// #region globals

import fs from 'fs' // node filesystem module
import path from 'path' // node path module
import { load as cheerioLoad } from 'cheerio/slim' // dom parser
import { createCompiler, aboutTemplate, collectWarnings, VALID_VARIABLE, NOTEDDY_PLACEHOLDER } from './compiler.js' // walks a template once so a render does not have to
import { canEmit, emit } from './codegen.js' // turns what the compiler worked out into javascript; browser builds swap this for a stub
import { encode, decode, FORMAT } from './precompiled.js' // reads and writes the data a template compiled ahead of time carries

const cheerioOptions = { lowerCaseAttributeNames: false, decodeEntities: false }
const browser = cheerioLoad.isCheerioPolyfill // true if we are executing in the browser context
const params = {} // teddy parameters
setDefaultParams() // set params to the defaults
let templates = {} // templates registered by hand with setTemplate, e.g. { "myTemplate.html": "<p>some markup</p>"}; this is how templates reach the browser, where there is no filesystem to read them from
let fileCache = {} // templates that were read from the filesystem, kept only when template caching is switched on
let compiledCache = new Map() // node trees built by the compiler, kept on the same terms as fileCache: only when template caching is switched on, so that editing a template still takes effect without a restart
const maxCompiledCache = 10000 // a caller that renders markup passed in as a string rather than by name must not grow this without bound
// the templates the one being compiled or rendered pulls in through <include>, recorded on its compiled entry. a static include is compiled into the template that includes it, so the entry is only as fresh as the templates it pulled in: setTemplate throws away every entry that pulled in the name it's given, and with caching off an entry that pulled in a file is compiled again rather than trusted
let activeDeps = null
// building a regular expression costs far more than using one, and a loop substitutes the same variables out of the same body on every iteration, so the patterns are compiled once and kept
const varPatterns = new Map()
function varPattern (source, escape) {
  const key = escape ? source : '\u0000raw:' + source
  let pattern = varPatterns.get(key)
  if (pattern === undefined) {
    pattern = new RegExp(escape ? source.replace(/[|\\{}()[\]^$+*?.]/g, '\\$&').replace(/-/g, '\\x2d') : source, 'i')
    if (varPatterns.size > 10000) varPatterns.clear() // a model that invents variable names without bound must not grow this forever
    varPatterns.set(key, pattern)
  }
  return pattern
}

// #endregion

// #region private methods

// resolves a template to its markup:
//
// a template may be the markup itself, the name of a template registered with setTemplate, or the path of a file to read
//
// returns null when a name is neither registered nor readable, so that callers can tell a template that is missing apart from one that legitimately rendered to nothing
//
// a confined load is one whose name came from the model, as a dynamic <include src="{page}"> does. the model is often built from the request, so such a name is never markup and is only ever read from inside the template root: a name like ../../secret or /etc/app/secret must not reach a file the app never meant to serve as a template
function loadTemplate (template, { confined = false } = {}) {
  // ensure template is a string
  if (typeof template !== 'string') {
    if (params.verbosity > 1) console.warn('teddy.loadTemplate attempted to load a template which is not a string.')
    return null
  }

  // markup passed in directly rather than a name to look up
  if (template.includes('<')) {
    if (confined) return null
    return removeTeddyComments(template)
  }

  const name = template
  const withExtension = name.slice(-5) === '.html' ? name : name + '.html'
  const confinedPath = confined ? pathWithinTemplateRoot(withExtension) : null

  // a template registered by hand wins over anything on the filesystem, which is what makes the same template work in the browser
  for (const key of [name, withExtension]) {
    if (typeof templates[key] === 'string') return removeTeddyComments(templates[key])
  }

  // a confined name that does not land inside the template root is not looked for any further, not even in the cache, which may hold a file a static include was allowed to read from outside it
  if (confined && confinedPath === null) {
    if (params.verbosity > 1) console.warn(`teddy: a dynamic <include> named "${name}", which is outside the template root, so it was not loaded.`)
    return null
  }

  // then whatever was read from the filesystem last time, if the caller asked for templates to be cached
  const cacheKey = confined ? confinedPath : name
  if (params.cacheTemplates && typeof fileCache[cacheKey] === 'string') return fileCache[cacheKey]

  // then the filesystem itself
  if (fs && fs.readFileSync) {
    const candidates = confined ? [confinedPath] : [withExtension, params.templateRoot + withExtension, params.templateRoot + '/' + withExtension]
    for (const candidate of candidates) {
      let contents
      try {
        contents = fs.readFileSync(candidate, 'utf8')
      } catch (e) {
        continue // try the next place it might be
      }
      contents = removeTeddyComments(contents)
      if (params.cacheTemplates) fileCache[cacheKey] = contents
      return contents
    }
  }

  return null // it is not a registered template and there is no file by that name
}

// the absolute path a confined name points at inside the template root, or null when it points anywhere else, whether by climbing out with .. or by being absolute
function pathWithinTemplateRoot (name) {
  if (!path || !path.resolve || name.includes('\0')) return null
  const root = path.resolve(params.templateRoot)
  const resolved = path.resolve(root, name)
  return resolved.startsWith(root.endsWith(path.sep) ? root : root + path.sep) ? resolved : null
}

// remove teddy {! comments !} and <!--! comments -->; also replace <escape>tags</escape> and <!--# content -->
function removeTeddyComments (renderedTemplate) {
  let oldTemplate
  do {
    oldTemplate = renderedTemplate

    // server-side comments. {! comments {! with comments in them !} !} are matched whole, and a delimiter with nothing to pair with is left as text
    let vars = matchByDelimiter(renderedTemplate, '{!', '!}')
    for (let i = 0; i < vars.length; i++) renderedTemplate = renderedTemplate.replace(`{!${vars[i]}!}`, '')

    vars = matchByDelimiter(renderedTemplate, '<!--!', '-->')
    for (let i = 0; i < vars.length; i++) renderedTemplate = renderedTemplate.replace(`<!--!${vars[i]}-->`, '')

    // <!--# escape --> blocks and <escape> tags
    const firstMatch = getFirstMatchByDelimiters(renderedTemplate, [['<!--#', '-->'], ['<escape>', '</escape>']])
    let newContent = firstMatch
    if (firstMatch) {
      if (firstMatch.startsWith('<!--#')) {
        newContent = newContent.substring(0, newContent.length - 3).slice(5)
        renderedTemplate = renderedTemplate.replace(firstMatch, escapeEntities(newContent.trim()))
      } else {
        newContent = newContent.substring(0, newContent.length - 9).slice(8)
        renderedTemplate = renderedTemplate.replace(firstMatch, escapeEntities(newContent.trim()))
      }
    }
  } while (oldTemplate !== renderedTemplate)
  return renderedTemplate
}

// evaluates a single <if> or <unless> tag
function evaluateConditional (conditions, model, values) {
  const conditionsLength = conditions.length
  // loop through conditions and reduce them to booleans
  for (let i = 0; i < conditionsLength; i++) {
    const condition = conditions[i]
    if (typeof condition === 'boolean') continue // if the condition is already a boolean then we don't need to reduce it to a boolean to evaluate it
    // reject conditions with invalid formatting. only the name is checked: what a condition compares against is the template's to choose, and a url or a time of day holds a colon, and base64 ends in =
    const equals = condition.indexOf('=')
    const conditionName = equals === -1 ? condition : condition.slice(0, equals)
    if (conditionName === '') {
      if (params.verbosity > 1) console.warn('teddy encountered a conditional statement with "=" at the beginning of a condition.')
      return false
    }
    if (conditionName.includes(':') && !conditionName.startsWith('not:')) {
      if (params.verbosity > 1) console.warn('teddy encountered a conditional statement with a "not:" that isn\'t at the beginning of a condition.')
      return false
    }
    // deal with boolean logic
    if (condition === 'and') {
      if (conditions[i - 1] && evaluateCondition(conditions[i + 1], model, values, i + 1)) {
        // if both sides of an and are true, then reduce all 3 condition blocks to true
        conditions[i - 1] = true
        conditions[i] = true
        conditions[i + 1] = true
      } else {
        // if either side of an and is false, then reduce all 3 condition blocks to false
        conditions[i - 1] = false
        conditions[i] = false
        conditions[i + 1] = false
      }
    } else if (condition === 'or') {
      if (conditions[i - 1] || evaluateCondition(conditions[i + 1], model, values, i + 1)) {
        // if either side of an or is true, then reduce all 3 condition blocks to true, as well as all condition blocks that preceded this or
        conditions.fill(true, 0, i + 2)
      } else {
        // if both sides of an or are false, then reduce all 3 condition blocks to false
        conditions[i - 1] = false
        conditions[i] = false
        conditions[i + 1] = false
      }
    } else if (condition === 'xor') {
      if (!!conditions[i - 1] === !!evaluateCondition(conditions[i + 1], model, values, i + 1)) {
        // if both sides of an xor are equal to each other, then reduce all 3 condition blocks to false
        conditions[i - 1] = false
        conditions[i] = false
        conditions[i + 1] = false
      } else {
        // if the two sides of an xor are not equal to each other, then reduce all 3 condition blocks to true
        conditions[i - 1] = true
        conditions[i] = true
        conditions[i + 1] = true
      }
    } else conditions[i] = evaluateCondition(condition, model, values, i)
  }
  return conditions.every(item => item === true) || false // if any of the booleans are false, then return false. otherwise return true
}

// the name a condition looks up in the model, or null when it is a boolean operator rather than a condition. this is the same for every render, so a compiled template works it out once and hands the looked up value in rather than having the lookup done again here
function conditionPath (condition) {
  if (typeof condition !== 'string') return null
  if (condition === 'and' || condition === 'or' || condition === 'xor') return null
  let path = condition.startsWith('not:') ? condition.slice(4) : condition
  const equals = path.indexOf('=')
  if (equals !== -1) path = path.slice(0, equals)
  return path
}

// determines whether a single condition in a teddy conditional is true or false
//
// values, when given, holds what each condition looks up already looked up, which is how a compiled template avoids splitting a dotted name apart on every render
function evaluateCondition (condition, model, values, index) {
  let not // stores whether the :not modifier is present
  if (typeof condition === 'string' && condition.includes('=')) { // it's an equality check condition
    not = !!condition.startsWith('not:') // true if "not:" is present
    if (not) condition = condition.slice(4) // remove the :not prefix
    // something="Some content": the name ends at the first =, and everything after it is the value, = characters and all
    const equals = condition.indexOf('=')
    const cond = condition.slice(0, equals)
    const val = condition.slice(equals + 1)
    const lookup = values ? values[index] : getOrSetObjectByDotNotation(model, cond)
    // the == is necessary because teddy does type-insensitive equality checks
    //
    // an <arg> holds markup rather than text, so a value that was passed through one is looked up here as it was escaped for the page
    if (lookup == val || (typeof lookup === 'string' && lookup === escapeEntities(val, true))) return !not // eslint-disable-line
    else return not // false
  } else { // it's a presence check
    not = typeof condition === 'string' ? !!condition.startsWith('not:') : false // true if "not:" is present
    if (not) condition = condition.slice(4) // remove the :not prefix
    const lookup = values ? values[index] : getOrSetObjectByDotNotation(model, condition)
    if (lookup) {
      if (typeof lookup === 'object' && Object.keys(lookup).length === 0) return not // false; empty object or array
      return !not // true; var is present
    } else return not // false; var is not present
  }
}

// render {variables}
function parseVars (templateString, model) {
  const vars = matchByDelimiter(templateString, '{', '}') // {vars{withVarsInThem}} are matched whole, and a brace with nothing to pair with is left as text
  for (let i = 0; i < vars.length; i++) {
    let match = vars[i]
    if (match === '') continue // empty {}
    if (!VALID_VARIABLE.test(match)) {
      if (params.verbosity > 2) console.warn(`teddy.parseVars encountered a {variable} that could not be parsed: {${match}}`)
      continue // skip invalid variables
    }
    if (match.includes('{')) {
      // there's a variable inside the variable name
      const originalMatch = match
      match = parseVars(match, model)
      try {
        templateString = templateString.replace(varPattern(`\${${originalMatch}}`, true), () => `\${${match}}`)
        templateString = templateString.replace(varPattern(`{${originalMatch}}`, true), () => `{${match}}`)
      } catch (e) {
        if (params.verbosity > 2) console.warn(`teddy.parseVars encountered a {variable} that could not be parsed: {${originalMatch}}`)
      }
    }
    const { name, text, skipTemplateLiteralReplacement } = resolveVariable(match, model)
    try {
      if (!skipTemplateLiteralReplacement) templateString = templateString.replace(varPattern(`\${${name}}`, true), () => text)
      templateString = templateString.replace(varPattern(`{${name}}`, true), () => text)
    } catch (e) {
      return templateString
    }
  }
  return templateString
}

// works out what a single {variable} should be replaced with, given its name and any flags on it
//
// this is shared by the interpreter above and by the compiler, which walks a template once and keeps a slot for every variable rather than rescanning the markup for it. the rules it implements are not obvious: a value of false or null resolves to the variable's own text, 0 writes as "0" when escaped but resolves to its own text when raw, an object writes as [Object] when escaped and as its own toString when raw, and |h blanks all of them. having one implementation of that is the only way the two paths can be relied on to agree
//
// returns { name, text, skipTemplateLiteralReplacement } where name is the variable as written and text is what to write
function resolveVariable (match, model) {
  const flags = variableFlags(match)
  return formatVariable(flags, getOrSetObjectByDotNotation(model, flags.name))
}

// which flags a {variable} carries and what its name is without them, worked out from the name alone. this is the same for every render of a template, so a compiled template settles it once rather than reading the last x characters of the name on every render
//
// raw is markup that is read for teddy code of its own, noparse is markup that is written as it is, and template is text that is read for {variables} of its own. a variable with none of those is text written as it is, which is also all that a |p with no |s asks for
function variableFlags (match) {
  const lastSixChars = match.slice(-6)
  const flagCount = lastSixChars.split('|').length - 1
  const has = flag => lastSixChars.includes(flag)
  return {
    match,
    name: has('|s') || has('|p') || has('|t') || has('|h') || has('|d') ? match.substring(0, match.length - flagCount * 2) : match,
    raw: has('|s') && !has('|p'),
    noparse: has('|s') && has('|p'),
    template: has('|t') && !has('|s') && !has('|p'),
    hide: has('|h'),
    display: has('|d')
  }
}

// content a render holds out of its markup, so nothing parses it, and puts back once the markup is finished. it's kept here rather than on the model, which belongs to whoever called render and may well be frozen, and a render saves and restores it around itself, so one render starting while another is underway holds out its own
let heldOut = []
function holdOut (content) {
  return heldOut.push(content) - 1
}

// what a variable writes, given its flags and the value the model had for it
//
// the rules here are not obvious: a value of false or null resolves to the variable's own text, 0 writes as "0" when escaped but resolves to its own text when raw, an object writes as [Object] when escaped and as its own toString when raw, and |h blanks all of them. this is the one place they are implemented, so every caller agrees about them
//
// returns { name, text, skipTemplateLiteralReplacement } where name is the variable as written and text is what to write
function formatVariable (flags, value) {
  const { match, raw, noparse, template, hide, display } = flags
  let parsed = value
  // a function's text is its source code, which is not something a page should ever be handed, so it writes as [Function] the way an object writes as [Object]. a symbol cannot be joined onto a string at all, so it's written as its description
  if (typeof parsed === 'function') parsed = '[Function]'
  else if (typeof parsed === 'symbol') parsed = String(parsed)

  if (!parsed && !display && (params.emptyVarBehavior === 'hide' || hide)) parsed = '' // display empty string instead of the variable text verbatim if this setting is set
  else if (parsed === 0 && !raw && !noparse) parsed = '0'
  // there is nothing to write, so the variable stays in the markup as its own text, without the |d that asked for it
  if (!parsed && parsed !== '') return { name: match, text: `{${match.replace('|d', '')}}`, skipTemplateLiteralReplacement: true }

  let text = parsed
  if (noparse) text = `<noteddy id="${holdOut(parsed)}"></noteddy>`
  else if (template) text = withoutRawFlags(escapeEntities(parsed))
  else if (!raw) text = escapeEntities(parsed, true)
  return { name: match, text, skipTemplateLiteralReplacement: false }
}

// a value that is only text can still be read again further on: a page handed to its layout as an argument is, and so is anything else passed on through a |s variable. a { in the value would be taken for the start of a {variable} by then, so its braces are swapped for characters set aside for a program's own use, and swapped back once the render is finished
//
// hardly any page has a value with a brace in it, and going over a finished page costs about as much as rendering it, so a render keeps note of whether it has any to swap back
const heldBraces = { '{': '\ufdd0', '}': '\ufdd1' }
let bracesHeld = false
function holdBraces (text) {
  if (typeof text !== 'string' || !/[{}]/.test(text)) return text
  bracesHeld = true
  return text.replace(/[{}]/g, brace => heldBraces[brace])
}
function restoreBraces (text) {
  return text.replace(/[\ufdd0\ufdd1]/g, held => held === heldBraces['{'] ? '{' : '}')
}

// a |t value is parsed for {variables} of its own, but what it holds came from the model, and nothing in the model gets to decide that something is written unescaped: a {variable|s} inside it is written escaped like the value around it
//
// each {variable} is taken whole, braces inside it and all, so that one built from another, such as {a{b}|s}, loses its |s too. a { that is never closed is not a variable, though one opened after it can be. text outside the braces is the value's own and is left as it is
//
// both of these go over the text once. a value is the model's to choose, and one built to make a slower scan go back over itself again and again would hold up the render
function withoutRawFlags (text) {
  if (typeof text !== 'string' || !text.includes('|s')) return text
  // a } closes the latest { still open, and a span starts where a pair that no other pair holds opens
  const opens = []
  const spans = []
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{') opens.push(i)
    else if (text[i] === '}' && opens.length > 0) {
      const open = opens.pop()
      // a pair closing after the ones inside it takes their place, since it holds them
      while (spans.length > 0 && spans[spans.length - 1][0] > open) spans.pop()
      spans.push([open, i + 1])
    }
  }
  let out = ''
  let from = 0
  for (const [open, close] of spans) {
    out += text.slice(from, open) + withoutAnyRawFlag(text.slice(open, close))
    from = close
  }
  return out + text.slice(from)
}

// takes out every |s, not only one that ends the text: a variable counts as raw when a |s turns up anywhere among its last few characters, so {x||ss} was raw as well. taking one out can leave another behind, as ||ss does, so an s that follows a | still standing cancels it, which is what taking them out until none is left comes to
function withoutAnyRawFlag (text) {
  if (!text.includes('|s')) return text
  const kept = []
  for (const character of text) {
    if (character === 's' && kept[kept.length - 1] === '|') kept.pop()
    else kept.push(character)
  }
  return kept.join('')
}

// escapes sensitive characters to prevent xss
const escapeHtmlEntities = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&#34;',
  "'": '&#39;'
}
// the same replacements again, and the ones for braces, indexed by character code, so that finding one costs no comparisons and builds no single character string to compare against
const escapeHtmlEntitiesByCode = []
for (const [character, replacement] of Object.entries({ ...escapeHtmlEntities, ...heldBraces })) escapeHtmlEntitiesByCode[character.charCodeAt(0)] = replacement

const needsEscaping = /[&<>"']/g // most values have nothing in them that needs escaping, and one scan settles that
const needsEscapingOrHolding = /[&<>"'{}]/g // the braces of a value that is only text are held in the same scan: see holdBraces
function escapeEntities (value, holdingBraces = false) {
  if (typeof value === 'object') { // cannot escape on this value
    if (!value) return false // it is falsy to return false
    else if (Array.isArray(value)) {
      if (value.length === 0) return false // empty arrays are falsy
      else return '[Array]' // print that it is an array with content in it, but do not print the contents
    }
    return '[Object]' // just print that it is an object, do not print the contents
  } else if (value === undefined) return false // cannot escape on this value; undefined is falsy
  else if (typeof value === 'boolean' || typeof value === 'number') return value // cannot escape on these values; if it's already a boolean or a number just return it
  else if (typeof value === 'function') return '[Function]' // never its source code
  else if (typeof value !== 'string') value = String(value) // a bigint or a symbol, which the scan below cannot read until it is a string

  // the regular expression engine finds the entities, which it does far faster than stepping through the value in javascript, and the stretches between them are copied a piece at a time rather than a character at a time. one pass over the value either way, and a value with nothing to escape is returned as it came in
  const pattern = holdingBraces ? needsEscapingOrHolding : needsEscaping
  pattern.lastIndex = 0
  let match = pattern.exec(value)
  if (match === null) return value

  let escaped = ''
  let copiedTo = 0
  do {
    const code = value.charCodeAt(match.index)
    if (code === 123 || code === 125) bracesHeld = true // { and }
    escaped += value.slice(copiedTo, match.index) + escapeHtmlEntitiesByCode[code]
    copiedTo = match.index + 1
    match = pattern.exec(value)
  } while (match !== null)

  return escaped + value.slice(copiedTo)
}

// turns the entities a page is given for sensitive characters back into the characters, for text that teddy itself is going to read or compare. &quot; and &apos; are how a template is likely to have written them
const unescapedEntities = { ...Object.fromEntries(Object.entries(escapeHtmlEntities).map(([character, entity]) => [entity, character])), '&quot;': '"', '&apos;': "'" }
function unescapeEntities (text) {
  return text.replace(/&(?:amp|lt|gt|quot|apos|#34|#39);/g, entity => unescapedEntities[entity])
}

// match strings by a custom delimiter
function matchByDelimiter (input, openDelimiter, closeDelimiter) {
  const stack = []
  const result = []
  const openLength = openDelimiter.length
  const closeLength = closeDelimiter.length
  for (let i = 0; i < input.length; i++) {
    if (input.substring(i, i + openLength) === openDelimiter) {
      stack.push(i + openLength)
      i += openLength - 1
    } else if (input.substring(i, i + closeLength) === closeDelimiter) {
      // a close with nothing open to pair with is text, not the end of a match: it used to pop nothing and report everything from the start of the input as a match
      if (stack.length === 0) {
        i += closeLength - 1
        continue
      }
      const start = stack.pop()
      if (stack.length === 0) result.push(input.substring(start, i))
      i += closeLength - 1
    }
  }

  return result
}

function getFirstMatchByDelimiters (str, delimiters) {
  const openers = []
  const closers = []
  for (const delimiter of delimiters) {
    openers.push(delimiter[0])
    closers.push(delimiter[1])
  }
  const currentlyOpenBrackets = {}
  let currentDelimiter = -1
  let match = ''

  for (let charIndex = 0; charIndex < str.length; charIndex++) {
    for (let delimiterIndex = 0; delimiterIndex < openers.length; delimiterIndex++) {
      if (currentDelimiter < 0 || currentDelimiter === delimiterIndex) {
        const opener = openers[delimiterIndex]
        const openerLength = opener.length
        const closer = closers[delimiterIndex]
        const closerLength = closer.length
        let chunk = str.substring(charIndex, charIndex + openerLength)
        if (chunk === opener) {
          if (!currentlyOpenBrackets[opener]) {
            match = opener.slice(0, -1)
            currentlyOpenBrackets[opener] = 1
            currentDelimiter = delimiterIndex
            charIndex = charIndex + openerLength - 1 // move the loop ahead beyond the delimiter
          } else {
            currentlyOpenBrackets[opener]++
          }
        } else {
          chunk = str.substring(charIndex, charIndex + closerLength)
          if (chunk === closer) {
            if (currentlyOpenBrackets[opener]) {
              if (currentlyOpenBrackets[opener] > 1) currentlyOpenBrackets[opener]-- // they're nested; keep going
              else if (currentlyOpenBrackets[opener] === 1) {
                match += closer
                return match
              }
            }
          }
        }
        if (currentlyOpenBrackets[opener]) match += str.charAt(charIndex)
      }
    }
  }

  return match
}

// gets or sets an object by dot notation, e.g. thing.nestedThing.furtherNestedThing: two arguments gets, three arguments sets
function getOrSetObjectByDotNotation (obj, dotNotation, value) {
  if (!obj) return false
  if (!dotNotation || typeof dotNotation === 'boolean' || typeof dotNotation === 'number') return dotNotation
  if (typeof dotNotation === 'string') return getOrSetObjectByDotNotation(obj, dotNotation.split('.'), value)
  else if (dotNotation.length === 1 && value !== undefined) {
    // a lookup is case insensitive, so a key that differs from this one only in case has to go: leaving both in place means which one a later lookup finds depends on the order the keys happen to be in. this matters most for <include> <arg> names, because the browser lowercases attribute names and cheerio does not, so an <arg camelCase> would otherwise sit next to a model key of the same name in a different case
    //
    // only a key this object owns is ambiguous with the one about to be written, so only those are looked at. a key it merely inherits from the model an enclosing loop or include was reached with is shadowed by the write rather than left sitting behind it, and deleting one would reach back into a model that enclosing scope is still rendering from
    const key = dotNotation[0]
    if (!Object.prototype.hasOwnProperty.call(obj, key)) {
      const lowerCaseKey = key.toLowerCase()
      for (const existing of Object.keys(obj)) {
        if (existing !== key && existing.toLowerCase() === lowerCaseKey) delete obj[existing]
      }
    }
    obj[key] = value
    return obj[key]
  } else {
    // walked rather than recursed: the recursion handed each step a copy of the rest of the path, so a name of three segments allocated two arrays every time it was read
    let current = obj
    for (let i = 0; i < dotNotation.length; i++) {
      if (!current) return false
      current = caseInsensitiveLookup(current, dotNotation[i])
    }
    return current
  }
  function caseInsensitiveLookup (obj, key) {
    if (key === 'length') return obj.length
    // a key that matches exactly is the overwhelming case, and answering it costs one lookup. the lowercased copy of the object below is only built when there is no exact match to be had, which is what stops a model lookup from costing as much as the object is wide on every single step of every single path
    //
    // asking what the object owns, rather than reading the key straight off it, is what makes an <arg> win against a model key that differs from it only in case. the browser lowercases attribute names, so an <arg escapeTest> arrives owned as escapetest while the model's own spelling is still reachable through the prototype chain: a plain read would find that one and stop, where the walk below prefers the key this object owns
    if (Object.prototype.hasOwnProperty.call(obj, key)) return obj[key]
    // a loop body and an included template see the model they were reached with through the prototype chain rather than through a copy of it, so the keys worth looking at are the inherited ones too. a key the object owns answers ahead of one it inherits, which is what an exact match one line above would have done
    const lowerCaseKey = key.toLowerCase()
    let own
    let ownFound = false
    let inherited
    let inheritedFound = false
    for (const k in obj) {
      if (k.toLowerCase() !== lowerCaseKey) continue
      if (Object.prototype.hasOwnProperty.call(obj, k)) {
        own = obj[k]
        ownFound = true
      } else if (!inheritedFound) {
        inherited = obj[k]
        inheritedFound = true
      }
    }
    return ownFound ? own : inherited
  }
}

// cheerio polyfill
function getAttribs (element) {
  const attributes = element.attributes
  const attributesObject = {}
  for (let i = 0; i < attributes.length; i++) {
    const attr = attributes[i]
    attributesObject[attr.name] = attr.value
  }
  return attributesObject
}

// #endregion

// #region public methods

// set params to the defaults
function setDefaultParams () {
  params.verbosity = 1
  params.templateRoot = './'
  params.emptyVarBehavior = 'display' // or 'hide'
  params.includeNotFoundBehavior = 'display' // or 'hide'
  params.cacheTemplates = false // whether to keep templates read from the filesystem in memory rather than reading them again on the next render
}

// mutator method to set verbosity param. takes human-readable string argument and converts it to an integer for more efficient checks against the setting
function setVerbosity (v) {
  switch (v) {
    case 'none':
    case 0:
      v = 0
      break
    case 'verbose':
    case 2:
      v = 2
      break
    case 'debug':
    case 'DEBUG':
    case 3:
      v = 3
      break
    default: // concise
      v = 1
  }
  params.verbosity = v
}

// mutator method to set template root param; must be a string
function setTemplateRoot (v) {
  params.templateRoot = String(v)
}

// mutator method to set empty var behavior param: whether to display {variables} that don't resolve as text ('display') or as an empty string ('hide')
function setEmptyVarBehavior (v) {
  if (v === 'hide') params.emptyVarBehavior = 'hide'
  else params.emptyVarBehavior = 'display'
}

// mutator method to set include tag not found param: whether to display an error when an <include> tag src can't be found
function setIncludeNotFoundBehavior (v) {
  if (v === 'hide') params.includeNotFoundBehavior = 'hide'
  else params.includeNotFoundBehavior = 'display'
}

// mutator method to set whether templates read from the filesystem are kept in memory
//
// off by default, matching how most other templating engines (e.g. ejs and pug) treat their own caching, so that editing a template takes effect without a restart
//
// express sets its own `view cache` setting per mode and teddy picks that up in render, so an express app gets caching in production and fresh reads in development without having to ask for either
function setCacheTemplates (v) {
  params.cacheTemplates = !!v
}

// access templates
function getTemplates () {
  return templates
}

// takes in a template string and outputs a function which when given data will render out html
function compile (templateString) {
  return function (model) {
    return render(templateString, model)
  }
}

const compiler = createCompiler({
  cheerioLoad,
  cheerioOptions,
  browser,
  params,
  variableFlags,
  formatVariable,
  withoutAnyRawFlag,
  holdOut,
  holdBraces,
  restoreBraces,
  escapeEntities,
  unescapeEntities,
  conditionPath,
  evaluateConditional,
  loadTemplate: (template, options) => { // (for the templates others include, whose repeated attributes need renaming as the including template's had: see prepareTemplate)
    const markup = loadTemplate(template, options)
    if (markup === null) return null
    if (activeDeps) activeDeps.add(template)
    return renameRepeatedAttributes(markup)
  },
  parseVars,
  getAttribs,
  getOrSetObjectByDotNotation
})

// gives every repeated attribute name on an element a unique one, before the markup is parsed, since html parsers keep only the first of an element's attributes with the same name, and teddy writes several on purpose, such as the true attribute of each of an element's one line ifs. it's done to a template's markup, and to every template it includes, as they're included
function renameRepeatedAttributes (markup) {
  return markup.replace(/<([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g, (match, tagName, attributes) => {
    const attrRegex = /([a-zA-Z0-9-:._${}]+)(?:=(["'])(.*?)\2|([^>\s]+))?/g
    const attrMap = new Map()
    let count = 1
    const processedAttributes = attributes.replace(attrRegex, (attrMatch, attrName, quote, attrValue) => {
      if (attrMap.has(attrName)) {
        const newAttrName = `${attrName}-teddyduplicate${count++}`
        return attrMatch.replace(attrName, newAttrName)
      } else {
        attrMap.set(attrName, true)
        return attrMatch
      }
    })
    return `<${tagName}${processedAttributes}>`
  })
}

// everything about a template that does not depend on the model: its markup with repeated attributes renamed, and the node tree the compiler built from it
//
// nodes is null for a template the compiler does not handle, and that answer is kept too, so a template it has already turned down is not walked again on every render only to be turned down again
//
// keyIsMarkup says the key is the template's own markup rather than a name it was looked up by. such an entry can never go stale, because the key is the content, so it is always kept: that is what makes teddy.compile() compile once even in development
//
// registered says the key is the name of a template registered with teddy.setTemplate. such an entry can't go stale either, since setTemplate throws away whatever was compiled under a name it's given new markup for, so it's always kept too: that is what lets a browser, which only ever has registered templates, render a template again without compiling it again
//
// an entry keyed by any other name can go stale, since the file behind the name may change, so it is kept only on the same terms as the template source itself
function prepareTemplate (cacheKey, markup, keyIsMarkup, emittedOut, registered = false) {
  const keep = keyIsMarkup || registered || params.cacheTemplates
  const prepared = renameRepeatedAttributes(markup)
  const deps = new Set()
  const outerDeps = activeDeps
  activeDeps = deps
  let nodes
  try {
    nodes = compiler.compileTemplate(prepared)
  } finally {
    activeDeps = outerDeps
  }
  // emitting javascript is faster than walking the tree, and needs to build a function from a string to do it, which a page under a strict content security policy may not do. browser builds therefore walk the tree, and so does any template holding a construct the emitter does not write code for
  let render = null
  if (canEmit(nodes)) {
    try {
      const emitted = emit(nodes, compiler.helpers)
      // only precompiling asks for this, and it is not kept on the entry: the source and the data behind it are wanted once, to be written out
      if (emittedOut) emittedOut.emitted = emitted
      render = emitted.render
    } catch (err) {
      if (params.verbosity > 1) console.warn(`teddy: could not emit javascript for this template, so it will be rendered by walking it instead: ${err.message}`)
      render = null
    }
  }
  const entry = { markup: prepared, nodes, render, keyIsMarkup, registered, deps }
  if (keep) {
    if (compiledCache.size > maxCompiledCache) compiledCache = new Map()
    compiledCache.set(cacheKey, entry)
  }
  return entry
}

// whether a name is that of a template registered with setTemplate, with or without its .html, which is how loadTemplate looks it up
function isRegistered (name) {
  if (name.includes('<')) return false
  return typeof templates[name] === 'string' || typeof templates[name.slice(-5) === '.html' ? name : name + '.html'] === 'string'
}

// whether a compiled entry pulled in a template read from the filesystem, which may have changed since without teddy hearing about it. a registered template can't change without setTemplate, which throws the entry away itself
function dependsOnFiles (entry) {
  if (!entry.deps) return false
  for (const name of entry.deps) if (!isRegistered(name)) return true
  return false
}

// mutator method to cache template
function setTemplate (file, template) {
  templates[file] = template
  // whatever was compiled under this name was compiled from the old markup, and so was every template that included it, since an include is compiled into the template that includes it
  const names = [file, file.slice(-5) === '.html' ? file.substring(0, file.length - 5) : file + '.html']
  for (const [key, entry] of compiledCache) {
    if (names.includes(key) || (entry.deps && names.some(name => entry.deps.has(name)))) compiledCache.delete(key)
  }
}

// mutator method to clear template cache entirely
function clearTemplates () {
  templates = {}
  fileCache = {}
  compiledCache = new Map()
}

// renders a template, given by name or as markup, against a model, and returns the markup it makes
//
// options apply to this render alone, and mean the same as the setters of the same names: verbosity, emptyVarBehavior, and cache (setCacheTemplates). a callback is called with the markup as well as it being returned, as express expects; express passes it third, in place of options, and it can come fourth after them
function render (template, model, options, callback) {
  if (typeof options === 'function') {
    callback = options
    options = null
  }
  const name = typeof template === 'string' && !template.includes('<') ? template : null
  const rendered = options ? withOptions(options, () => aboutTemplate(name, renderTemplate, template, model)) : aboutTemplate(name, renderTemplate, template, model)
  if (typeof callback === 'function') return callback(null, rendered)
  return rendered
}

// does some work with render options in place, and puts the settings back as they were afterward
const RENDER_OPTIONS = { verbosity: setVerbosity, emptyVarBehavior: setEmptyVarBehavior, cache: setCacheTemplates }
function withOptions (options, work) {
  if (!options) return work()
  const before = { verbosity: params.verbosity, emptyVarBehavior: params.emptyVarBehavior, cacheTemplates: params.cacheTemplates }
  for (const [name, set] of Object.entries(RENDER_OPTIONS)) if (options[name] !== undefined) set(options[name])
  try {
    return work()
  } finally {
    Object.assign(params, before)
  }
}

// renders a template, as render does, but into a DocumentFragment rather than a string of markup, ready to insert into a page. it's only for the browser, or anywhere else with a DOM
//
// an element written with a ref attribute is handed back by name in the fragment's refs, with the attribute taken off, so the code inserting the fragment has the elements it needs without querying for them: <button ref="ok"> is fragment.refs.ok. a name names one element; if more than one has the same name, the first is the one in refs
function renderFragment (template, model, options) {
  const doc = globalThis.document
  if (!doc) throw new Error('teddy: renderFragment builds a DocumentFragment, which needs a DOM, and there is none here. use teddy.render, which returns the markup as a string')
  const holder = doc.createElement('template')
  holder.innerHTML = render(template, model, options)
  const fragment = holder.content
  fragment.refs = {}
  for (const el of fragment.querySelectorAll('[ref]')) {
    const name = el.getAttribute('ref')
    if (fragment.refs[name]) {
      if (params.verbosity > 0) console.warn(`teddy: more than one element in the fragment has the ref "${name}", and refs holds the first of them`)
    } else fragment.refs[name] = el
    el.removeAttribute('ref')
  }
  return fragment
}

// compiles a template, given by name or as markup, without rendering it, and returns what compiling it turned up: the warnings teddy would otherwise print, each naming the template, or an empty array if there's nothing wrong with it. a build can run this over its templates and fail on anything it returns
//
// only what can be told from the template alone is reported; what depends on a model, such as a loop over something the model doesn't have, is said when the template is rendered
function check (template) {
  if (typeof template !== 'string') return ['the template to check is not a string']
  const markup = template.includes('<')
  const source = loadTemplate(template)
  if (source === null) return [`${template}: there is no template by this name`]
  return collectWarnings(() => aboutTemplate(markup ? null : template, () => prepareTemplate(template, source, markup, undefined, isRegistered(template))))
}

// renders a template, returning the markup it makes
function renderTemplate (template, model) {
  // ensure template is a string
  if (typeof template !== 'string') {
    if (params.verbosity > 1) console.warn('teddy.render attempted to render a template which is not a string.')
    return ''
  }

  // ensure model is an object
  if (typeof model !== 'object' || model === null) {
    if (params.verbosity > 1) console.warn('teddy.render was passed an invalid model.')
    model = {} // allow the template to render if an invalid model is supplied, but it will have an empty model
  }

  // what the model says about the template root and caching applies to this render alone, and the settings are put back afterward: a render that happens to come through express must not change how the next one, which may not, finds and caches its templates
  //
  // a model that says nothing about either, which is nearly every render outside express, goes straight to rendering: saving and restoring the settings costs a render of a small template a fifth of its time
  if (!model.settings && typeof model.cache !== 'boolean') return renderPrepared(template, model)
  return renderWithModelSettings(template, model)
}

function renderWithModelSettings (template, model) {
  const templateRoot = params.templateRoot
  const cacheTemplates = params.cacheTemplates
  try {
    // express.js support. express allows views to be a list of directories, and includes are looked for in the first of them
    const views = model.settings ? (Array.isArray(model.settings.views) ? model.settings.views[0] : model.settings.views) : null
    if (typeof views === 'string' && views && path) params.templateRoot = path.resolve(views)

    // caching is taken from the render options the way other templating engines (e.g. ejs and pug) take theirs, so that whoever is calling teddy decides
    //
    // an explicit `cache` option wins; otherwise express' own `view cache` setting is used, which express turns on in production and off in development, so an express app gets the right behavior without asking for it
    if (typeof model.cache === 'boolean') params.cacheTemplates = model.cache
    else if (model.settings && typeof model.settings['view cache'] === 'boolean') params.cacheTemplates = model.settings['view cache']

    return renderPrepared(template, model)
  } finally {
    params.templateRoot = templateRoot
    params.cacheTemplates = cacheTemplates
  }
}

// renders a template once the settings for this render are in place
function renderPrepared (template, model) {
  let renderedTemplate

  // everything about a template that does not depend on the model is done once and kept together against the argument the caller passed, whether that was a name or the markup itself
  //
  // the entry is looked for before anything else happens, because reading the template and stripping its comments are template level work too
  let prepared = compiledCache.get(template)
  // a name may point at different markup than it did last time, so an entry keyed by one is only trusted on the same terms as the template source itself. an entry keyed by markup cannot go stale, because the key is the content, and neither can one keyed by the name of a registered template, because registering new markup under that name throws the entry away
  if (prepared && !prepared.keyIsMarkup && !prepared.registered && !prepared.precompiled && !params.cacheTemplates) prepared = undefined
  // and any entry that pulled in a file through an <include> is only as fresh as that file, so it is trusted on the same terms too
  if (prepared && !prepared.precompiled && !params.cacheTemplates && dependsOnFiles(prepared)) prepared = undefined
  if (!prepared) {
    let source = loadTemplate(template)
    // a name that resolves to nothing falls back to being rendered as though it were markup
    if (source === null) source = template.slice(-5) === '.html' ? template.substring(0, template.length - 5) : template
    prepared = prepareTemplate(template, source, template.includes('<'), undefined, isRegistered(template))
  }
  renderedTemplate = prepared.markup

  // render from what the compiler worked out about this template: emitted javascript where that was possible, and a walk of the node tree otherwise. neither reparses the markup
  const state = { values: [] }
  const outerHeldOut = heldOut
  const outerBracesHeld = bracesHeld
  const outerDeps = activeDeps
  heldOut = []
  bracesHeld = false
  // a dynamic <include> pulls its template in during the render, so what it pulls in is recorded against this entry too
  activeDeps = prepared.deps || null
  try {
    renderedTemplate = prepared.render ? prepared.render(model, state) : compiler.renderNodes(prepared.nodes, model, state)

    // put back what was held out of the markup. a block can hold others that were held out before it, as a page written into its layout with |s|p does, so what goes back in is gone over too
    const putBack = (markup, before) => String(markup).replace(NOTEDDY_PLACEHOLDER, (placeholder, id) => id < before ? putBack(heldOut[id], id) : placeholder)
    if (heldOut.length > 0) renderedTemplate = putBack(renderedTemplate, heldOut.length)
    if (bracesHeld) renderedTemplate = restoreBraces(renderedTemplate)
  } finally {
    heldOut = outerHeldOut
    bracesHeld = outerBracesHeld
    activeDeps = outerDeps
  }

  return renderedTemplate
}

// #endregion

// writes a template out as the javascript teddy would otherwise have built for it at runtime, so that a browser can be handed the fast render rather than the slow one
//
// this runs where the emitter is, which is node: the returned string is an es module, meant to be written to a file at build time and loaded by the page that needs it. registerPrecompiled below is what the page then calls. nothing is built from a string at runtime, so a strict content security policy is satisfied
const PRECOMPILED_WRAPPERS = {
  // for a bundler, for node's `import`, and for a browser's <script type="module">
  esm: body => `export default ${body}\n`,

  // for `require`, and for a bundler that would rather have commonjs
  cjs: body => `module.exports = ${body}\n`,

  // for a plain <script src> with no module loader anywhere: the templates collect on one global, keyed by name, so that a page can load as many of them as it likes without them colliding
  global: (body, name) => `;(function (root) {\n  root.teddyPrecompiled = root.teddyPrecompiled || {}\n  root.teddyPrecompiled[${JSON.stringify(name)}] = ${body}\n})(typeof globalThis !== 'undefined' ? globalThis : this)\n`
}

function precompile (template, options = {}) {
  // the emitter is not in a browser build, so there would be nothing here to write out. saying so plainly beats reporting it as a template the emitter does not cover
  if (browser) throw new Error('teddy: precompiling needs the code emitter, which browser builds do not carry. run teddy.precompile in node, at build time, and load what it writes with teddy.registerPrecompiled')
  if (typeof template !== 'string') throw new Error('teddy: precompile needs a template, given by name or as markup, and what it was given is not a string')
  const format = options.format ?? 'esm'
  const wrap = PRECOMPILED_WRAPPERS[format]
  if (!wrap) throw new Error(`teddy: "${format}" is not a way teddy can write a precompiled template. it writes ${Object.keys(PRECOMPILED_WRAPPERS).join(', ')}`)
  let source = loadTemplate(template)
  if (source === null) source = template.slice(-5) === '.html' ? template.substring(0, template.length - 5) : template
  const out = {}
  prepareTemplate(template, source, template.includes('<'), out)
  if (!out.emitted) throw new Error(`teddy: "${template}" holds something the emitter does not write code for, so it cannot be precompiled. it still renders by walking its node tree`)
  const body = `{
  format: ${FORMAT},
  name: ${JSON.stringify(template)},
  data: ${JSON.stringify(encode(out.emitted.data))},
  render: function (m, r, s) {
${out.emitted.source}
  }
}`
  return `// teddy precompiled template: ${template}
// generated: do not edit. rebuild this by running teddy.precompile() against the template again
${wrap(body, template)}`
}

// takes what precompile wrote and renders with it from here on, in place of compiling the template
function registerPrecompiled (artifact) {
  if (!artifact || typeof artifact.render !== 'function') throw new Error('teddy: registerPrecompiled needs what teddy.precompile wrote')
  if (artifact.format !== FORMAT) throw new Error(`teddy: this template was precompiled for teddy's format ${artifact.format}, and this teddy reads format ${FORMAT}. precompile it again`)
  const data = decode(artifact.data, compiler.helpers.node)
  const runtime = { ...compiler.helpers, ...data }
  compiledCache.set(artifact.name, {
    markup: '',
    // there is no node tree behind a precompiled template: the emitted render is the only way it renders, and it is never the one that falls back to walking
    nodes: null,
    render: (model, state) => artifact.render(model, runtime, state),
    keyIsMarkup: false,
    precompiled: true,
    // its includes were compiled into it ahead of time and there is no source behind it to compile again, so nothing it pulls in is recorded against it
    deps: null
  })
  return artifact.name
}

export default {
  params,

  // functions
  compile,
  setDefaultParams,
  setVerbosity,
  setTemplateRoot,
  setEmptyVarBehavior,
  setIncludeNotFoundBehavior,
  setCacheTemplates,
  getTemplates,
  setTemplate,
  clearTemplates,
  render,
  renderFragment,
  check,
  precompile,
  registerPrecompiled,
  __express: render
}
