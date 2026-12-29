// teddy's compiler
//
// the structure of a template does not change between renders, only the values do. this module walks a template once and emits a tree of nodes that a render walks
//
// three rules:
//
// 1. static markup is taken from cheerio's own serializer, never reconstructed. the compiler replaces each teddy construct in the parsed dom with a placeholder text node and then serializes the whole document, so the literal chunks between placeholders are the same as what the interpreter would have produced
//
// 2. anything the compiler does not recognize abandons the compile entirely and the template is delegated to the interpreter; partial coverage is therefore safe: a template can only ever come out faster or unchanged, never wrong
//
// 3. value level semantics are not reimplemented here: formatVariable and evaluateConditional are teddy's own, called from here, so nothing about what a {variable} or an <if> means lives in two places

function internalError (detail) {
  return new Error(`teddy: internal compiler error: ${detail}. this is a bug in teddy, not in your template.`)
}

// everything teddy has to say about a template goes through here, so a warning names the template it's about, and teddy.check can collect what compiling a template turns up instead of it being printed. level is the verbosity a warning needs before it's printed
let templateName = null // the template being compiled or rendered, if it has a name
let collected = null // the warnings teddy.check is collecting, while it is
export function aboutTemplate (name, work, a, b) {
  const outer = templateName
  templateName = name
  try {
    return work(a, b) // (handed its arguments rather than closing over them, since render calls this every time and a closure is an allocation)
  } finally {
    templateName = outer
  }
}
export function collectWarnings (work) {
  const outer = collected
  collected = []
  try {
    work()
    return collected
  } finally {
    collected = outer
  }
}
const collecting = () => collected !== null
function warn (params, message, level = 1) {
  if (collected) return collected.push(templateName ? `${templateName}: ${message}` : message)
  if (params.verbosity >= level) console.warn(`teddy: ${templateName ? `${templateName}: ` : ''}${message}`)
}

// marks where a construct's output goes. it contains no character a parser treats as special, so it survives being parsed and serialized again. the browser build swaps cheerio for a small polyfill over the native dom, so the compiler uses only the parts both of them provide
//
// a control character does not belong in markup, but a template is free to contain one, so the one used is picked per template from those the template does not already contain
const TOKEN_CANDIDATES = ['\u0001', '\u0002', '\u0003', '\u0004', '\u0005', '\u0006', '\u0007', '\u000e', '\u000f']

const SELECTION_ATTRS = [['selected-value', 'option[value]', 'selected'], ['checked-value', 'input[type="checkbox"][value], input[type="radio"][value]', 'checked']]

// tags whose presence around a construct means an enclosing construct owns it, so it is compiled as part of that one's body rather than on its own
const STRUCTURAL = new Set(['if', 'unless', 'elseif', 'elseunless', 'else', 'loop', 'include', 'arg', 'noteddy', 'noparse', 'pre'])
const ARM_TAGS = new Set(['elseif', 'elseunless', 'else'])

// an opening or closing teddy tag written in a <title>, whose contents an html parser reads as text. <pre> is left out: inside a title it is text like any other element
const TITLE_TAG_NAMES = [...STRUCTURAL, 'inline'].filter(name => name !== 'pre').join('|')
const TITLE_TEDDY_TAG = new RegExp(`<\\/?(?:${TITLE_TAG_NAMES})(?=[\\s/>])`, 'i')
const TITLE_NON_TEDDY_LT = new RegExp(`<(?!\\/?(?:${TITLE_TAG_NAMES})(?=[\\s/>]))`, 'gi')
// stands in for a < in a title that is not a teddy tag while the title is parsed again, and is turned back into a < afterward, so the title is written out as it was written in. it is a private use character, which no template has a reason to hold
const TITLE_LT_PLACEHOLDER = ''
const TITLE_LT_PLACEHOLDERS = new RegExp(TITLE_LT_PLACEHOLDER, 'g')

// teddy tags that can be left over once every construct has been claimed, because they only mean anything next to something else
const ORPHANABLE = ['arg', 'else', 'elseif', 'elseunless']
const OPENERS = new Set(['if', 'unless'])
const JOINERS = new Set(['and', 'or', 'xor'])
const OUTCOMES = new Set(['true', 'false'])

// every construct that owns the markup inside it, found in one pass so the outermost of them can be picked out. a one line if is in here through its outcome attributes, which is also how the interpreter finds them
//
// a <noteddy> or <pre> carrying an id is teddy's own marker for content it has already lifted out, not something in the template, so it is left alone here exactly as the old renderer left it alone
const CONSTRUCTS = 'if, unless, loop, include, inline, noteddy:not([id]), noparse:not([id]), pre:not([id]), [true], [false]'

// a sequence of one line ifs on one element needs the element's opening tag worked out for whichever combination of outcomes a render arrives at. there are two to the power of however many conditions there are, so each is built as a render first calls for it and then kept, rather than all of them up front

// teddy's rule for what counts as a variable name: digits alone, or a letter, _ or $ followed by any run of the characters a name, its dots, its flags and the braces of a variable inside it may hold
//
// it used to spell the dotted segments out as a group of their own, (\.[a-zA-Z_$][...]*)*, repeated after the run. the run already takes a dot and every character a segment can hold, so the group matched nothing more, but it gave the engine two ways to take each dot, and a name it then turned down, such as a.a.a.a.a.a!, was tried every way they could be combined: twice as long for each dot. a value from the model reaches this, so 60 characters of one held a render, and the whole process with it, for seconds and more. this matches exactly the same names in time proportional to the name
export const VALID_VARIABLE = /^(?:\d+|[a-zA-Z_$][a-zA-Z0-9_$|{}.-]*)$/

// the flags written at the end of a variable, such as the |s in {a{b}|s}
//
// read backward from the end a pair at a time rather than with a regular expression: /(?:\|[psthd])*$/ is tried from every position in the name in turn, and a name holding a long run of |p before something that is not a flag, which a value from the model can be, took time proportional to the square of its length
function flagSuffix (name) {
  let start = name.length
  while (start >= 2 && name[start - 2] === '|' && 'psthd'.includes(name[start - 1])) start -= 2
  return name.slice(start)
}

// how deep a variable's name may be built from variables inside it, as {a{b{c}}} is three deep. a template never needs more than a few, and each level is compiled and rendered by a call of its own, so a value from the model nesting thousands of them took time proportional to the square of its length and then ran the stack out. a name nested deeper than this is written as text, as any brace pair that is not a variable is
const MAX_NAME_NESTING = 16

// what a value has to contain before anything further needs doing with it. deliberately specific: a value carrying ordinary markup such as <strong> is finished as it stands, and treating it otherwise would cost every template that injects safe html
const LOOKS_LIKE_TEDDY = /\{|<\/?(?:if|unless|elseif|elseunless|else|loop|include|arg|inline|noteddy|noparse)\b|\s(?:true|false|selected-value|checked-value)=|\sif-/i

// whether a value carries teddy tags, as opposed to only carrying {variables}. a value of only variables and text cannot affect the shape of the document, so nothing about it has to be checked before compiling it
const HAS_TEDDY_TAGS = /<\/?(?:if|unless|elseif|elseunless|else|loop|include|arg|inline|noteddy|noparse)\b|\s(?:true|false|selected-value|checked-value)=|\sif-/i

// teddy's marker for a block it has lifted out of the markup. one of these turns up inside a value whenever a rendered fragment is passed on through another variable, which is what a layout taking its page as an argument does, and it is not something to look at a second time
export const NOTEDDY_PLACEHOLDER = /<noteddy id="(\d+)"(?: pre="true")?><\/noteddy>/g

// elements that never carry a closing tag, so an unclosed one of these does not mean the markup is unfinished
const VOID_ELEMENTS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'])

// elements whose contents are not markup as far as teddy is concerned: a browser reads the contents of a script, style, or textarea as plain text, and noteddy, noparse, and a pre without a parse attribute are teddy's own ways of asking for the same
const UNPARSED_CONTENT = new Set(['script', 'style', 'textarea', 'noteddy', 'noparse', 'pre'])

// the tags in some markup, as matches of [whole, closing slash, name, rest of the tag], skipping over anything inside an element whose contents are not markup
//
// counting the tags inside those as though they were real is what made a script holding a string like "<include src=x>" look like markup that opens a tag it never closes
//
// a tag can only close at a >, so nothing after the last one can be a tag. stopping there matters: the pattern below tries every < in turn, and each one with no > after it was read to the end of the source before it failed, which took markup holding many of them, as a raw value from the model can, time proportional to the square of its length
function * tagsOutsideUnparsedContent (source) {
  const lastClose = source.lastIndexOf('>')
  const tag = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g
  let match
  while (tag.lastIndex < lastClose && (match = tag.exec(source))) {
    yield match
    const name = match[2].toLowerCase()
    if (match[1] || !UNPARSED_CONTENT.has(name) || match[3].trimEnd().endsWith('/')) continue
    if (name === 'pre' && /(^|\s)parse(\s|=|$)/i.test(match[3])) continue // a <pre parse> asks for its contents to be parsed
    const close = new RegExp(`</${name}\\s*>`, 'ig')
    close.lastIndex = tag.lastIndex
    const found = close.exec(source)
    if (!found) return // the element runs to the end, so nothing after its opening tag is markup
    tag.lastIndex = found.index // resume at the closing tag, so that it is matched next
  }
}

// stands in for what a variable writes when working that out needs a model, which is the uncommon case
const NEEDS_MODEL = Symbol('teddy: value needs a model')

// how many opening tags of a one line if are worth writing out in full. two conditions on one element is four tags, which is already more than almost any element carries
const MAX_EMITTED_VARIANTS = 4

// what makes a plain value worth a second look: a character that has to be escaped, or a brace, which has to be held until the render is finished
const QUICK_VALUE_STOP = /[&<>"'{}]/

// values that came in through the model and have been compiled, kept against the value itself so a page rendering the same snippet over and over compiles it once
//
// what is kept is bounded by how much text it holds as well as by how many values. counting values alone let a model built from requests fill the cache with ten thousand values of whatever size it liked, which is enough to run the process out of memory. a value longer than MAX_KEPT_VALUE_LENGTH is never kept at all: a snippet worth keeping recurs, and recurs short, and compiling a value costs time in proportion to its length, so compiling a long one again costs nothing a render was not already paying to write it
const MAX_VALUE_TEMPLATES = 10000
const MAX_KEPT_VALUE_LENGTH = 65536
const MAX_VALUE_TEMPLATE_CHARACTERS = 8000000

// the bodies a dynamic <include> keeps, one per template its src has resolved to. only templates that exist are kept, so the names a model can make up do not grow this, but a template root holding a great many templates still must not
const MAX_DYNAMIC_BODIES = 1000

// a value may refer to another value, which may refer to another, and so on. a value that comes around again is a loop the model cannot resolve, and it is reported rather than chased
const MAX_VALUE_DEPTH = 1000

export function createCompiler (deps) {
  const {
    cheerioLoad,
    cheerioOptions,
    browser,
    params,
    variableFlags,
    withoutAnyRawFlag,
    formatVariable,
    holdOut,
    holdBraces,
    restoreBraces,
    escapeEntities,
    unescapeEntities,
    conditionPath,
    evaluateConditional,
    loadTemplate: load,
    parseVars,
    getAttribs,
    getOrSetObjectByDotNotation
  } = deps

  // #region compiling

  // every template pulled in through an include is counted, so that a value from the model that included one is known not to be safe to keep compiled: the template it pulled in may change
  let loads = 0
  function loadTemplate (template, options) {
    const markup = load(template, options)
    if (markup !== null) loads++
    return markup
  }

  let token = TOKEN_CANDIDATES[0]
  const tokenFor = index => token + index + token

  // what renderValue writes a held out block's placeholder as while a value is parsed: a character from the private use area, which no parser or serializer does anything with, around a secret made once for this compiler. a value from the model never sees the secret, so it cannot write a stand-in of its own and move a held out block somewhere else, such as into an attribute it could break out of
  const standInSecret = Array.from(globalThis.crypto.getRandomValues(new Uint32Array(4)), n => n.toString(36)).join('')
  const STAND_IN = new RegExp(`\ue000${standInSecret}(\\d+)\ue000`, 'g')

  // returns a node tree, or null if the template contains anything this compiler does not handle yet, which means the caller should interpret it instead
  function compileTemplate (source, stack = []) {
    token = TOKEN_CANDIDATES.find(candidate => !source.includes(candidate)) ?? TOKEN_CANDIDATES[0]
    // one slot list for the whole template, so a placeholder found inside a construct's body means the same thing there as it did in the document it came out of
    const slots = []
    const nodes = compileMarkup(source, slots, stack)
    // bodies are compiled after their document has been serialized, and compiling one can add slots of its own, so this walks the list as it grows rather than a snapshot of it
    for (let i = 0; i < slots.length; i++) compileSlotBody(slots[i], slots)
    return nodes
  }

  function compileSlotBody (slot, slots) {
    if (slot.type === 'arm') {
      const arm = slot.branch.arms[slot.index]
      if (arm.body === null) arm.body = compileMarkup(arm.bodySource, slots, slot.stack)
      return
    }
    if (slot.bodySource !== null && slot.body === null) slot.body = compileMarkup(slot.bodySource, slots, slot.stack)
    // an argument's body is a template in its own right, rendered against the model the include is reached with
    if (slot.bindings) {
      for (const binding of slot.bindings) {
        if (binding.body === null) binding.body = compileMarkup(binding.bodySource, slots, slot.stack)
      }
    }
    // a component's light dom is written at the call site, so it is rendered against the model the include was reached with rather than against the partial's
    if (slot.lightSource !== null && slot.lightNodes === null) slot.lightNodes = compileMarkup(slot.lightSource, slots, slot.stack)
    // the fallback a component carries is its own template again, so it is rendered against the same model the shadow root was
    if (slot.fallbackSource !== null && slot.fallbackNodes === null) slot.fallbackNodes = compileMarkup(slot.fallbackSource, slots, slot.stack)
  }
  // every node is made here, and every one of them carries the same fields in the same order whether it uses them or not
  //
  // v8 gives an object its shape from the fields it is written with, and reading one field across a dozen different shapes is a lookup it cannot cache. renderNodes reads node.type off every node in a template, so a dozen shapes made that read, and the reads after it, as slow as a lookup gets. one shape makes them all the fastest kind. the nodes are built once when a template is compiled rather than once per render, so the fields a node does not use cost nothing worth counting
  function makeNode (type) {
    return {
      type,
      value: null,
      stack: null,
      body: null,
      bodySource: null,
      branch: null,
      index: 0,
      through: null,
      keyName: null,
      valName: null,
      conditionals: null,
      outcomesNeedModel: false,
      variantNeedsModel: false,
      openTag: null,
      closeTag: null,
      tagName: null,
      variants: null,
      src: null,
      bindings: null,
      compiled: null,
      valueSources: null,
      ownValue: null,
      name: null,
      css: null,
      js: null,
      element: null,
      hydrate: null,
      openNodes: null,
      mode: null,
      lightSource: null,
      lightNodes: null,
      fallbackSource: null,
      fallbackNodes: null,
      flags: null,
      raw: false,
      dollar: false,
      path: null,
      nameNodes: null
    }
  }

  function compileMarkup (source, slots, stack) {
    reportStrayClosingTags(source)
    const dom = cheerioLoad(source || '', cheerioOptions)

    parseTitleContents(dom)
    applySelectionAttributes(dom, slots)

    // every construct is found in one pass and narrowed to the outermost of them, so none of the elements about to be replaced contains another. that is what lets each body be captured intact: going type by type would mean replacing a loop that sits inside an element whose body has not been read yet
    const outermost = Array.from(dom(CONSTRUCTS)).filter(el => !hasConstructAncestor(el))
    const claimed = new Set()

    for (const el of outermost) {
      if (claimed.has(el)) continue
      const name = tagNameOf(el)
      if (OPENERS.has(name)) claimConditional(dom, el, slots, claimed, stack)
      else if (name === 'loop') claimLoop(dom, el, slots, stack)
      else if (name === 'include') claimInclude(dom, el, slots, stack)
      else if (name === 'inline') claimInline(dom, el, slots)
      else if (name === 'noteddy' || name === 'noparse') claimNoParse(dom, el, slots, false)
      else if (name === 'pre') claimPre(dom, el, slots)
      else claimOneLineIf(dom, el, slots, stack)
    }

    // anything teddy still recognizes at this point belongs to nothing, and goes
    sweepOrphanedTags(dom)

    return buildNodes(dom.html(), slots)
  }

  // whether an attribute name or value on a teddy element holds a {variable}
  const hasVars = text => typeof text === 'string' && text.includes('{')

  // resolves any {variables} written in a teddy element's attribute name or value against the model
  //
  // what comes back is the text as the model has it, since a teddy construct is about to read it or compare it, rather than what would be written into the page: |p, |s, and |t only say how a variable is written, so they are stripped first, and what is escaped or held for the page is undone. text that ends up in the page after all has to be escaped there
  const withoutWritingFlags = text => text.includes('|') ? text.replace(/\|[pst](?=\||\})/g, '') : text
  function resolveVars (text, model) {
    return hasVars(text) && model ? restoreBraces(unescapeEntities(parseVars(withoutWritingFlags(text), model))) : text
  }

  // looks up a model path written in a teddy element's attribute, resolving any {variables} in the path first
  function lookupVar (path, model) {
    const resolved = resolveVars(path, model)
    return resolved ? getOrSetObjectByDotNotation(model, resolved) : undefined
  }

  // what a set of conditions asks, worked out while the template is compiled: for each one the name it looks up, whether it is negated, and what it compares against
  //
  // this covers one condition on its own and two joined by a single operator, which between them is nearly every conditional anyone writes. anything else, and anything with a quirk in it that the general path handles specially, comes back null and is left to that path
  //
  // knowing this at compile time is what lets a render answer a conditional without building an argument list, reducing it in place, and reading the same strings apart again every time
  function conditionChecks (pairs) {
    const checks = []
    for (const [rawName, rawValue] of pairs) {
      if (rawName === 'and' || rawName === 'or' || rawName === 'xor') {
        checks.push(rawName)
        continue
      }
      let name = rawName
      const not = name.startsWith('not:')
      if (not) name = name.slice(4)
      // a colon anywhere in the name but the not: prefix is something the general path rejects outright and warns about, an equals sign in the name would be read as the start of the value, and a name holding a {variable} is not known until there is a model to read it from
      if (!name || name.includes(':') || name.includes('=') || hasVars(name)) return null
      if (!rawValue) {
        checks.push({ path: name, not, compare: null })
        continue
      }
      // a value holding a {variable} is not known until there is a model to read it from, so it is left to the general path
      if (hasVars(rawValue)) return null
      checks.push({ path: name, not, compare: rawValue })
    }
    const shapeIsOne = checks.length === 1 && typeof checks[0] === 'object'
    const shapeIsPair = checks.length === 3 && typeof checks[0] === 'object' && typeof checks[1] === 'string' && typeof checks[2] === 'object'
    return shapeIsOne || shapeIsPair ? checks : null
  }

  // whether a value counts as being there. an empty object or an empty array does not
  function valuePresent (value) {
    return value ? !(typeof value === 'object' && Object.keys(value).length === 0) : false
  }

  // whether one condition holds, given the value it looks up already looked up
  function settleCheck (check, value) {
    let result
    if (check.compare === null) result = valuePresent(value)
    else result = value == check.compare // eslint-disable-line eqeqeq -- teddy compares conditions loosely on purpose, so "1" and 1 are the same answer
    return check.not ? !result : result
  }

  // whether conditions of a shape settled at compile time hold
  //
  // the general path's reduction is not repeated here, it is not needed: one condition reduces to itself, and two joined by an operator reduce to that operator applied to both. everything else still goes through the general path, which is the only place those rules are written
  function settleChecks (checks, model, values) {
    const first = settleCheck(checks[0], values ? values[0] : getOrSetObjectByDotNotation(model, checks[0].path))
    if (checks.length === 1) return first
    const second = settleCheck(checks[2], values ? values[2] : getOrSetObjectByDotNotation(model, checks[2].path))
    if (checks[1] === 'and') return first && second
    if (checks[1] === 'or') return first || second
    return first !== second // xor
  }

  // every arm of a conditional chain gets its own slot. the interpreter leaves the whitespace between arms in place and writes the winning arm's content where that arm sat, so one slot for a whole chain would move content and change the output
  function claimConditional (dom, el, slots, claimed, stack) {
    const branch = { arms: [] }
    for (const arm of collectChain(el)) {
      claimed.add(arm)
      const attribs = readAttribs(arm)
      branch.arms.push({
        kind: tagNameOf(arm),
        attribs,
        checks: conditionChecks(attribs),
        // compiled once the document has been serialized: recursing now would descend into a dom that is still being rewritten
        bodySource: dom(arm).html(),
        body: null
      })
      const armNode = makeNode('arm')
      armNode.branch = branch
      armNode.index = branch.arms.length - 1
      armNode.stack = stack
      slots.push(armNode)
      dom(arm).replaceWith(tokenFor(slots.length - 1))
    }
  }

  function claimLoop (dom, el, slots, stack) {
    const attribs = readAttribs(el)
    const node = makeNode('loop')
    node.stack = stack
    node.through = attribValue(attribs, 'through')
    node.keyName = attribValue(attribs, 'key')
    node.valName = attribValue(attribs, 'val')
    node.bodySource = dom(el).html()
    slots.push(node)
    dom(el).replaceWith(tokenFor(slots.length - 1))
  }

  // an element carrying one line ifs has an opening tag that depends on the model, so it cannot be part of the static markup. rather than reproducing how the dom parser writes an attribute list out, the opening tag is worked out here for every combination of outcomes, by that same parser, applying the same attribute changes the interpreter applies. the render then picks one of them
  function claimOneLineIf (dom, el, slots, stack) {
    const pairs = readAttribs(el)

    // an element can carry a sequence of one line conditionals rather than only one: a condition, any further conditions joined to it, then the outcomes for that condition, and then possibly another condition beginning the next one in the sequence
    const conditionals = []
    let current = null
    for (const [name, value] of pairs) {
      if (name.startsWith('if-')) {
        if (!current || current.ifTrue !== undefined || current.ifFalse !== undefined) {
          current = { argSources: [], args: null, dynamic: false, ifTrue: undefined, ifFalse: undefined }
          conditionals.push(current)
        }
        // split the way the interpreter splits it rather than by length, so an attribute name containing if- more than once is read identically
        const condition = name.split('if-')[1]
        current.argSources.push([condition, value])
        // a condition whose name or value holds a variable is not known until there is a model to read it from, exactly as for an <if> tag. the variable may sit anywhere in the name or value rather than at its head, so any brace means it has to be resolved
        if (hasVars(condition) || hasVars(value)) current.dynamic = true
      } else if (OUTCOMES.has(name)) {
        if (current) current[name === 'true' ? 'ifTrue' : 'ifFalse'] = value.replaceAll('&quot;', '"')
      } else if (JOINERS.has(name)) {
        if (current) current.argSources.push([name, null])
      }
    }
    if (!conditionals.length) {
      warn(params, `a <${tagNameOf(el)}> carries a "${pairs.find(([name]) => OUTCOMES.has(name))?.[0]}" attribute with no if- condition for it to be the outcome of, so it has been removed.`)
      for (const [name] of pairs) if (OUTCOMES.has(name) || JOINERS.has(name)) dom(el).removeAttr(name)
      return
    }

    // a condition holding nothing model dependent is reduced to its finished form once, here, rather than being rebuilt on every render
    for (const conditional of conditionals) {
      if (!conditional.dynamic) conditional.args = conditionArgs(conditional.argSources, null)
      conditional.checks = conditional.dynamic ? null : conditionChecks(conditional.argSources)
    }

    const { openTag, closeTag } = splitTag(dom, el)
    // whether either half of a one line if has anything to ask a model about, settled here so that emitted code inside a <loop> knows not to build one. working out which outcomes apply needs a model only for a condition this could not settle, and writing the opening tag needs one only if the tag or an outcome holds a {variable}
    const outcomesNeedModel = conditionals.some(conditional => !conditional.checks)
    const variantNeedsModel = hasVars(openTag) || conditionals.some(conditional => hasVars(conditional.ifTrue) || hasVars(conditional.ifFalse))
    const node = makeNode('attrs')
    node.conditionals = conditionals
    node.outcomesNeedModel = outcomesNeedModel
    node.variantNeedsModel = variantNeedsModel
    node.openTag = openTag
    node.closeTag = closeTag
    node.tagName = tagNameOf(el)
    node.variants = []
    node.bodySource = dom(el).html()
    node.stack = stack
    slots.push(node)
    dom(el).replaceWith(tokenFor(slots.length - 1))
  }

  // an <include> is resolved while compiling: the partial is loaded, compiled, and becomes part of the parent's tree, so nothing about finding or parsing it is left to happen per render
  //
  // an <arg> is compiled as a template of its own and rendered against the model the include is reached with, rather than being handed to the partial as unrendered markup for a later pass to finish. that is what keeps an argument carrying markup or a {variable} on the fast path, and it resolves such an argument against the caller's model rather than against the partial's, which differs only where one argument's body names another argument
  //
  // what the html spec allows a custom element to be called, near enough: lower case, starting with a letter, and holding at least one hyphen. the hyphen is what keeps it from colliding with a tag the browser may define later, and is why a name without one is not a custom element at all
  const CUSTOM_ELEMENT_NAME = /^[a-z][a-z0-9.]*-[a-z0-9._-]*$/

  // what an include reads for itself, so that everything else written on one can be passed along to the element it renders as
  const COMPONENT_ATTRIBUTES = new Set(['src', 'as', 'hydrate', 'mode'])

  // where a component's markup is written
  //
  // `both` writes it into a declarative shadow root and keeps a copy of it beside that as fallback content, so that a browser which builds shadow roots renders the first and one which does not renders the second. `shadow` writes the shadow root alone, which is smaller but renders nothing at all where declarative shadow dom is unsupported, including in anything that parses html without being a browser. `light` writes the fallback alone, into the element's light dom
  const COMPONENT_MODES = new Set(['both', 'shadow', 'light'])

  // the slot the fallback of a `both` component names, which no component defines
  //
  // a browser that builds the shadow root leaves a child naming a slot that is not there unassigned, and an unassigned child is not rendered, so the fallback sits there inert. one that does not build it has no slots to assign anything to, ignores the attribute, and renders the fallback
  const FALLBACK_SLOT = 'teddy-fallback'

  // markup inside one of these is content rather than something to render, so an element written there is left as it was
  const UNPARSED = new Set(['pre', 'noteddy', 'noparse'])

  function hasUnparsedAncestor (el) {
    let parent = el.parent || el.parentNode
    while (parent) {
      if (parent.teddyTemplateHost) {
        parent = parent.teddyTemplateHost
        continue
      }
      const name = tagNameOf(parent)
      if (!name) return false
      // a <pre parse> is asking for its contents to be parsed, so it does not own them
      if (UNPARSED.has(name) && !(name === 'pre' && carriesParse(parent))) return true
      parent = parent.parent || parent.parentNode
    }
    return false
  }

  // an html parser reads what is inside a <title> as text rather than markup, so cheerio hands a title back holding a single text node and a teddy tag written in it is never found
  //
  // a <textarea> is left alone: its text is what the user sees and edits, and a tag written there is meant as text, on the server and in a browser alike
  //
  // a title may hold a bare < as text, as in `a<b and c`, so only a title holding a teddy tag is parsed again, and every other < in it is held out while it is, so that it stays text rather than opening an element that swallows the rest of the title. the browser's parser keeps such a < as text in the same way
  function parseTitleContents (dom) {
    if (browser) return
    for (const el of Array.from(dom('title')).filter(el => !hasUnparsedAncestor(el))) {
      const text = dom(el).text()
      if (!TITLE_TEDDY_TAG.test(text)) continue
      const contents = cheerioLoad(text.replace(TITLE_NON_TEDDY_LT, TITLE_LT_PLACEHOLDER), cheerioOptions).root().contents()
      for (const node of contents) restoreTitleLessThans(node)
      dom(el).empty().append(contents)
    }
  }

  // puts back each < parseTitleContents held out, wherever it ended up: in text, or in the value of an attribute on a teddy tag
  function restoreTitleLessThans (node) {
    if (typeof node.data === 'string') node.data = node.data.replace(TITLE_LT_PLACEHOLDERS, '<')
    if (node.attribs) for (const name in node.attribs) node.attribs[name] = node.attribs[name].replace(TITLE_LT_PLACEHOLDERS, '<')
    if (node.children) for (const child of node.children) restoreTitleLessThans(child)
  }

  // what a component's markup looks like in the light dom, where a <style> would leak to the rest of the page, a <slot> has no shadow root to project anything into, and a <script> has already run once as part of the page
  //
  // a component holding a default <slot> would project the fallback straight back into itself beside the real content, so that one is held out of the slots by name. a component whose slots are all named, or which has none, needs nothing: its fallback is unassigned already
  function fallbackMarkup (markup) {
    const dom = cheerioLoad(markup || '', cheerioOptions)
    const slots = Array.from(dom('slot')).filter(el => !hasUnparsedAncestor(el))
    const held = slots.some(el => !attribValue(readAttribs(el), 'name'))
    for (const el of Array.from(dom('style, script, slot')).filter(el => !hasUnparsedAncestor(el))) dom(el).remove()
    const stripped = dom.html()
    return held ? `<div slot="${FALLBACK_SLOT}">${stripped}</div>` : stripped
  }

  // what a component's as and mode are allowed to be. each is checked when the template is compiled if it is written out, and when it is rendered if it holds a {variable}, so these are the one place the rules and the way they are reported live
  function checkElementName (src, element) {
    if (!CUSTOM_ELEMENT_NAME.test(element)) throw new Error(`teddy: "${element}" cannot name a custom element, so <include src="${src}" as="${element}"> has nothing it could render as. the name has to be lower case and hold a hyphen, like "my-card"`)
  }
  function checkMode (src, element, mode) {
    if (!COMPONENT_MODES.has(mode)) throw new Error(`teddy: <include src="${src}" as="${element}" mode="${mode}"> asks for a mode that is not one of ${[...COMPONENT_MODES].join(', ')}`)
  }
  function checkHydrateKey (src, element, hydrate, name) {
    if (name.includes('.')) throw new Error(`teddy: <include src="${src}" as="${element}" hydrate="${hydrate}"> names "${name}", and a component is sent whole model keys rather than paths into them. name the key that holds it instead`)
  }

  // a template that includes itself would otherwise be compiled forever
  function checkNotCycling (stack, src) {
    if (stack.includes(src)) throw new Error(`teddy: the template "${src}" includes itself, directly or through the templates it includes, so it can never finish compiling. include stack: ${stack.concat(src).map(name => JSON.stringify(name)).join(' -> ')}`)
  }

  // the markup an include renders: the template it names, or what teddy writes in place of one it could not find
  //
  // confined is set for a src that came from the model, which is only ever read from inside the template root: see loadTemplate
  function includedMarkup (src, confined = false) {
    const markup = loadTemplate(src, { confined })
    return markup !== null ? markup : missingMarkup(src)
  }

  // written is the src as it goes into the page, which one that came from the model has to be escaped for
  function missingMarkup (src, written = src) {
    warn(params, `an <include> has a src set to a template that could not be found: ${src}`, 2)
    return params.includeNotFoundBehavior === 'display' ? `Template "${written}" not found!` : ''
  }

  function claimInclude (dom, el, slots, stack) {
    const attribs = readAttribs(el)
    const src = attribValue(attribs, 'src')

    // the interpreter drops an include with no src rather than leaving anything behind
    if (!src) {
      warn(params, 'an <include> has no src attribute, so it has been removed.', 2)
      dom(el).replaceWith('')
      return
    }

    const element = attribValue(attribs, 'as')
    const mode = attribs.some(([name]) => name === 'mode') ? attribValue(attribs, 'mode') : 'both'
    const passed = element ? attribs.filter(([name]) => !COMPONENT_ATTRIBUTES.has(name)).map(([name, value]) => value === '' ? ` ${name}` : ` ${name}="${value}"`).join('') : ''
    let hydrateList = null
    let lightSource = null

    if (element) {
      if (!hasVars(element)) checkElementName(src, element)
      if (!hasVars(mode)) checkMode(src, element, mode)
      lightSource = Array.from(dom(el).contents()).filter(child => tagNameOf(child) !== 'arg').map(child => dom(child).toString()).join('')
      const hydrate = attribValue(attribs, 'hydrate')
      if (!hydrate && attribs.some(([name]) => name === 'hydrate')) throw new Error(`teddy: <include src="${src}" as="${element}" hydrate> does not say what the component needs, so there is nothing to send it. name the model keys it renders from, like hydrate="product"`)
      if (hydrate) {
        hydrateList = hydrate.split(',').map(name => name.trim()).filter(Boolean)
        for (const name of hydrateList) {
          if (!hasVars(name)) checkHydrateKey(src, element, hydrate, name)
        }
      }
    }

    // a src, as, or mode that names a variable is not known until there is a model to read it from, so the partial behind it is loaded and compiled on the first render that asks for it and kept against that name
    if (hasVars(src) || hasVars(element) || hasVars(mode)) {
      const node = makeNode('dynamicInclude')
      node.src = src
      node.bindings = readArgs(dom, el)
      node.compiled = new Map()
      node.stack = stack
      if (element) {
        node.element = element
        node.mode = mode
        node.openTag = passed
        node.lightSource = lightSource
        node.hydrate = hydrateList
      }
      slots.push(node)
      dom(el).replaceWith(tokenFor(slots.length - 1))
      return
    }

    checkNotCycling(stack, src)
    const markup = includedMarkup(src)

    const node = makeNode('scope')
    node.src = src
    node.bindings = readArgs(dom, el)
    node.bodySource = markup
    node.stack = stack.concat(src)
    if (element) {
      node.element = element
      node.mode = mode
      if (mode === 'light') node.bodySource = fallbackMarkup(markup)
      else if (mode === 'both') node.fallbackSource = fallbackMarkup(markup)
      node.openNodes = []
      pushText(node.openNodes, `<${element}${passed}>${mode === 'light' ? '' : '<template shadowrootmode="open">'}`)
      node.lightSource = lightSource
      node.hydrate = hydrateList
    }
    slots.push(node)
    dom(el).replaceWith(tokenFor(slots.length - 1))
  }

  // selected-value and checked-value mark whichever of an element's descendants carries a matching value
  //
  // when the value is written in the template the marking is settled here and nothing is left to a render. when it comes from the model, each candidate descendant gets its opening tag both ways and the render picks, which is the same approach one line ifs use
  //
  // a candidate written inside a <loop> or an <if> is still written in the template, so it is found and prepared here too; it simply ends up inside that construct's body and is decided once per iteration
  //
  // a candidate arriving through an <include> is the one case this cannot reach, because the partial has not been pulled in yet when this runs
  function applySelectionAttributes (dom, slots) {
    for (const [attr, childSelector, marker] of SELECTION_ATTRS) {
      for (const el of Array.from(dom(`[${attr}]`))) {
        if (browser) el.attribs = getAttribs(el)
        if (!inlineIncludes(dom, el)) {
          warn(params, `a ${attr} could not be applied because the elements it would mark come from an <include> that cannot be resolved before rendering: either its src is a variable, or it takes arguments. move the ${attr} inside the included template.`)
          for (const name of Object.keys(el.attribs || {})) {
            if ((name.includes('-teddyduplicate') ? name.split('-teddyduplicate')[0] : name) === attr) dom(el).removeAttr(name)
          }
          continue
        }

        // the attribute can be written more than once, each naming another value to mark. one that is a {variable} on its own may be a list in the model, so the variable's name is kept beside it
        const valueSources = []
        for (const [name, source] of readAttribs(el)) {
          if (name !== attr || !source) continue
          const variable = source.slice(1, -1)
          valueSources.push({ source: hasVars(source) ? source : unescapeEntities(source), list: source === `{${variable}}` && bracesPairUp(variable) ? variableFlags(variable).name : null })
        }
        for (const child of Array.from(dom(el).find(childSelector))) {
          if (browser) child.attribs = getAttribs(child)
          const ownValue = hasVars(child.attribs.value) ? child.attribs.value : unescapeEntities(child.attribs.value)
          // a match between two values that are both written out is settled here, and one that waits on the model is left to the render
          if (!hasVars(ownValue) && valueSources.some(({ source }) => source === ownValue)) dom(child).attr(marker, marker)
          else if (hasVars(ownValue) || valueSources.some(({ source }) => hasVars(source))) claimSelectionCandidate(dom, child, slots, valueSources, ownValue, marker)
        }

        // the attribute has done its job, and the interpreter takes it off too
        for (const name of Object.keys(el.attribs || {})) {
          if ((name.includes('-teddyduplicate') ? name.split('-teddyduplicate')[0] : name) === attr) dom(el).removeAttr(name)
        }
      }
    }
  }

  // an <include> inside a selection container is pulled in here, before the candidates are looked for, because otherwise its <option> or <input> elements would not be there to find. only a plain include can be inlined this way: one taking arguments has a scope of its own, which inlining would lose
  function inlineIncludes (dom, container) {
    for (let round = 0; round < 10; round++) {
      const includes = Array.from(dom(container).find('include'))
      if (!includes.length) return true
      for (const el of includes) {
        const src = attribValue(readAttribs(el), 'src')
        if (!src || hasVars(src)) return false
        for (const child of Array.from(dom(el).children())) if (tagNameOf(child) === 'arg') return false
        const markup = loadTemplate(src)
        if (markup === null) return false
        dom(el).replaceWith(markup)
      }
    }
    return false // includes nested past any sensible depth
  }

  // one candidate for a selected-value or checked-value whose value is not known yet: its opening tag is prepared both marked and unmarked, and the render writes whichever the model calls for
  function claimSelectionCandidate (dom, el, slots, valueSources, ownValue, marker) {
    const tagName = tagNameOf(el)
    const { openTag, closeTag } = splitTag(dom, el)
    const probe = cheerioLoad(openTag + closeTag, cheerioOptions)
    const target = probe(tagName)[0]
    if (!target) throw internalError(`a <${tagName}> could not be read back after being parsed on its own`)
    probe(target).attr(marker, marker)
    const rebuilt = probe(target).toString()
    const markedTag = closeTag && rebuilt.endsWith(closeTag) ? rebuilt.slice(0, rebuilt.length - closeTag.length) : rebuilt

    const node = makeNode('selection')
    node.valueSources = valueSources
    node.ownValue = ownValue
    node.variants = [openTag, markedTag].map(tag => compileOpeningTag(tag, closeTag, readAttribs(el)))
    node.closeTag = closeTag
    node.bodySource = dom(el).html()
    node.stack = []
    slots.push(node)
    dom(el).replaceWith(tokenFor(slots.length - 1))
  }

  // an opening tag compiled on its own, for an element that is prepared in more than one version and has its contents and closing tag written by whatever picks between them
  //
  // one carrying a one line if is compiled as markup, since as text its if- attributes would be written out as they are: the element is compiled with nothing in it, and is marked to be written without its closing tag. the versions are always walked rather than emitted, so the walker is the only thing that has to honor the mark
  //
  // compiling it chooses a placeholder token of its own, which the template being compiled around it is still using, so that is put back afterward
  function compileOpeningTag (tag, closeTag, attribs) {
    if (!attribs.some(([name]) => name.startsWith('if-'))) {
      const text = []
      pushText(text, tag)
      return text
    }
    const outerToken = token
    const nodes = compileTemplate(tag + closeTag)
    token = outerToken
    for (const node of nodes) if (node.type === 'attrs') node.openingTagOnly = true
    return nodes
  }

  // <noteddy> and <noparse> keep their contents out of teddy's hands. the interpreter lifts them out of the markup, renders everything else, and puts them back at the very end; here they simply become a piece of text nothing further is done to, which is the same thing said more directly
  function claimNoParse (dom, el, slots, keepTags) {
    const node = makeNode('raw')
    node.value = keepTags ? dom(el).toString() : dom(el).html()
    slots.push(node)
    dom(el).replaceWith(tokenFor(slots.length - 1))
  }

  // a <pre> keeps its own tags as well as its contents, unless it carries a parse attribute, which asks for the opposite: its contents are compiled like anything else and the attribute itself comes off, which is what the stray tag sweep does for the interpreter
  function claimPre (dom, el, slots) {
    if (carriesParse(el)) {
      dom(el).removeAttr('parse')
      return
    }
    claimNoParse(dom, el, slots, true)
  }

  function carriesParse (el) {
    if (browser) el.attribs = getAttribs(el)
    return !!el.attribs && Object.prototype.hasOwnProperty.call(el.attribs, 'parse')
  }

  // an <inline> becomes a <style> or a <script> that keeps the rest of its attributes, such as a nonce. the model decides which of the two it is, so the opening tag of each is prepared here
  function claimInline (dom, el, slots) {
    const attribs = readAttribs(el)
    const node = makeNode('inline')
    node.css = attribValue(attribs, 'css')
    node.js = attribValue(attribs, 'js')
    for (const name of Object.keys(el.attribs || {})) if (['css', 'js'].includes(name.split('-teddyduplicate')[0])) dom(el).removeAttr(name)
    const attributes = splitTag(dom, el).openTag.slice('<inline'.length)
    node.variants = ['style', 'script'].map(tag => compileOpeningTag(`<${tag}${attributes}`, `</${tag}>`, attribs))
    slots.push(node)
    dom(el).replaceWith(tokenFor(slots.length - 1))
  }

  function readArgs (dom, el) {
    const bindings = []
    for (const child of Array.from(dom(el).children())) {
      if (tagNameOf(child) !== 'arg') continue
      if (browser) child.attribs = getAttribs(child)
      // the interpreter takes an argument's name from its first attribute, and skips one that has none
      const name = Object.keys(child.attribs || {})[0]
      if (!name) continue
      bindings.push({ name, bodySource: dom(child).html(), body: null })
    }
    return bindings
  }

  // a template is parsed before the model contributes anything to it, so it has to be well formed on its own
  //
  // only a close with no open at all is reported: html leaves plenty of tags implicitly closed, and complaining about those would be noise
  function reportStrayClosingTags (source) {
    if ((params.verbosity < 1 && !collecting()) || !source || !source.includes('</')) return
    const open = []
    for (const match of tagsOutsideUnparsedContent(source)) {
      const name = match[2].toLowerCase()
      if (VOID_ELEMENTS.has(name) || match[3].trimEnd().endsWith('/')) continue
      if (!match[1]) open.push(name)
      else if (open.includes(name)) open.splice(open.lastIndexOf(name), 1)
      else {
        warn(params, `the template closes a <${name}> it never opened. templates are parsed on their own, so a closing tag cannot be paired up by markup arriving through the model, and this one will be dropped.`)
        return
      }
    }
  }

  // an element's opening and closing tags, taken apart by length rather than by looking for a bracket, since an attribute value may contain one. a void element has no closing tag and all of its serialization is the opening tag
  function splitTag (dom, el) {
    const outer = dom(el).toString()
    const inner = dom(el).html() || ''
    const closeTag = `</${tagNameOf(el)}>`
    if (!outer.endsWith(closeTag) || outer.length < closeTag.length + inner.length) return { openTag: outer, closeTag: '' }
    return { openTag: outer.slice(0, outer.length - closeTag.length - inner.length), closeTag }
  }

  // the opening tag as it looks with one combination of outcomes applied: the parser is handed the tag on its own, the one line if attributes come off it, the outcomes go on, and the result is read back out. bit `i` of outcomes is set when condition `i` came out true
  function openTagFor (openTag, closeTag, tagName, conditionals, outcomes) {
    const probe = cheerioLoad(openTag + closeTag, cheerioOptions)
    const target = probe(tagName)[0]
    if (!target) throw internalError(`a <${tagName}> carrying a one line if could not be read back after being parsed on its own`)
    if (browser) target.attribs = getAttribs(target)

    // the interpreter takes every one line if attribute off before it applies any outcome, so an outcome lands after whatever attributes the element keeps
    for (const name of Object.keys(target.attribs || {})) {
      const clean = name.includes('-teddyduplicate') ? name.split('-teddyduplicate')[0] : name
      if (clean.startsWith('if-') || OUTCOMES.has(clean) || JOINERS.has(clean)) probe(target).removeAttr(name)
    }
    for (let i = 0; i < conditionals.length; i++) {
      const outcome = (outcomes >> i) & 1 ? conditionals[i].ifTrue : conditionals[i].ifFalse
      if (!outcome) continue
      // the attribute's name ends at the first =, and its value is everything after it, = characters included, with only the quotes around it taken off
      const equals = outcome.indexOf('=')
      const name = equals === -1 ? outcome : outcome.slice(0, equals)
      let value = equals === -1 ? '' : outcome.slice(equals + 1)
      if (value.length > 1 && (value[0] === '"' || value[0] === "'") && value[value.length - 1] === value[0]) value = value.slice(1, -1)
      probe(target).attr(name, value)
    }

    const rebuilt = probe(target).toString()
    return closeTag && rebuilt.endsWith(closeTag) ? rebuilt.slice(0, rebuilt.length - closeTag.length) : rebuilt
  }

  // from an <if> or <unless>, the elseif, elseunless and else tags belonging to it. this mirrors the interpreter's sibling walk exactly, including that it steps over text nodes and stops at the next fresh if or unless
  function collectChain (el) {
    const chain = [el]
    let sibling = el.nextSibling
    while (sibling) {
      const name = tagNameOf(sibling)
      if (ARM_TAGS.has(name)) {
        chain.push(sibling)
        sibling = sibling.nextSibling
      } else if (OPENERS.has(name)) break
      else sibling = sibling.nextSibling
    }
    return chain
  }

  function tagNameOf (el) {
    if (!el) return ''
    return (browser ? el.nodeName?.toLowerCase() : el.name) || ''
  }

  // an element's attributes in source order, as pairs rather than an object. a condition may name the same variable or the same operator twice, and those arrive renamed so an html parser will not drop them; collapsing them into an object by their real names would silently throw one away and change what the condition means
  function readAttribs (el) {
    if (browser) el.attribs = getAttribs(el)
    const pairs = []
    for (const name in el.attribs) {
      pairs.push([name.includes('-teddyduplicate') ? name.split('-teddyduplicate')[0] : name, el.attribs[name]])
    }
    return pairs
  }

  function attribValue (pairs, name) {
    for (const [key, value] of pairs) if (key === name) return value
    return undefined
  }

  function hasConstructAncestor (el) {
    let parent = el.parent || el.parentNode
    while (parent) {
      // a template's children sit in a fragment of its own, so the walk continues from the template that fragment belongs to: a construct enclosing the template still encloses what is inside it
      if (parent.teddyTemplateHost) {
        parent = parent.teddyTemplateHost
        continue
      }
      const name = tagNameOf(parent)
      if (!name || name === 'body' || name === 'html' || name === 'root' || name === '#document-fragment') return false
      // a <pre parse> is asking for its contents to be parsed, so it does not own them
      if ((STRUCTURAL.has(name) && !(name === 'pre' && carriesParse(parent))) || carriesOneLineIf(parent)) return true
      parent = parent.parent || parent.parentNode
    }
    return false
  }

  function carriesOneLineIf (el) {
    if (browser) el.attribs = getAttribs(el)
    if (!el.attribs) return false
    for (const name in el.attribs) {
      if (OUTCOMES.has(name.includes('-teddyduplicate') ? name.split('-teddyduplicate')[0] : name)) return true
    }
    return false
  }

  // by the time this runs every construct has been claimed, so a teddy tag still standing here is one that belongs to nothing: e.g. an <arg> with no <include> around it, or an <else> with no <if> before it
  function sweepOrphanedTags (dom) {
    for (const name of ORPHANABLE) {
      for (const el of Array.from(dom(name))) {
        warn(params, `a <${name}> in the template has no ${name === 'arg' ? '<include> around it' : 'preceding <if> or <unless>'}, so it and its contents have been removed.`)
        dom(el).remove()
      }
    }
    for (const el of Array.from(dom('*'))) {
      if (browser) el.attribs = getAttribs(el)
      for (const name in el.attribs) {
        const clean = name.includes('-teddyduplicate') ? name.split('-teddyduplicate')[0] : name
        // a one line if is claimed before this runs, and one carrying no condition has had its attributes taken off, so nothing should be left here
        if (OUTCOMES.has(clean)) throw internalError(`a "${clean}" attribute survived one line if compilation on a <${tagNameOf(el)}>`)
      }
    }
  }

  // splits the serialized markup on its placeholders, and splits the literal text between them into runs of markup and variable slots
  function buildNodes (markup, slots) {
    const nodes = []
    let cursor = 0

    while (cursor < markup.length) {
      const open = markup.indexOf(token, cursor)
      if (open === -1) {
        pushText(nodes, markup.slice(cursor))
        break
      }
      pushText(nodes, markup.slice(cursor, open))
      const close = markup.indexOf(token, open + 1)
      if (close === -1) throw internalError('a placeholder did not survive serialization intact')
      const index = Number(markup.slice(open + 1, close))
      if (!Number.isInteger(index) || !slots[index]) throw internalError(`a placeholder referred to a slot that does not exist: ${JSON.stringify(markup.slice(open + 1, close))}`)
      nodes.push(slots[index])
      cursor = close + 1
    }

    return nodes
  }

  function pushTextNode (nodes, value) {
    const node = makeNode('text')
    node.value = value
    nodes.push(node)
  }

  // nesting is how deep inside variable names this text sits: see MAX_NAME_NESTING
  function pushText (nodes, text, nesting = 0) {
    if (!text) return
    let cursor = 0
    let literalFrom = 0

    while (cursor < text.length) {
      const open = text.indexOf('{', cursor)
      if (open === -1) break

      // the closing brace is found by counting nested braces, the way teddy's own delimiter matcher does, so that only an outermost balanced pair is ever treated as a variable. that is what keeps a css rule or a block of javascript from being read as one: the interpreter does not substitute a variable sitting inside a brace pair either
      let depth = 0
      let close = -1
      for (let i = open; i < text.length; i++) {
        if (text[i] === '{') depth++
        else if (text[i] === '}' && --depth === 0) {
          close = i
          break
        }
      }
      if (close === -1) break // the braces do not balance, so the rest of this run is text
      const inner = text.slice(open + 1, close)

      if (!inner || !VALID_VARIABLE.test(inner)) {
        // not a variable, so the whole pair is ordinary text and the scan resumes after it
        cursor = close + 1
        continue
      }

      // a variable name may hold a variable of its own: {a{b}} resolves b, joins the result onto a, and looks up whatever that spells. the name is a little template, so it is compiled as one and rendered when there is a model to render it against
      const computed = inner.includes('{')
      if (computed && nesting >= MAX_NAME_NESTING) {
        cursor = close + 1
        continue
      }

      // teddy substitutes a variable in both its {name} and its template literal ${name} form, so a dollar immediately before the brace is part of this variable's span and is consumed with it
      const spanStart = open > literalFrom && text[open - 1] === '$' ? open - 1 : open
      if (spanStart > literalFrom) pushTextNode(nodes, text.slice(literalFrom, spanStart))
      if (computed) {
        // its flags are the ones written after the name in the template, settled here. they are never read off the name once it is rendered: the part of it a value supplied could end in |s, and a value doesn't get to decide that something is written unescaped
        const suffix = flagSuffix(inner)
        const nameNodes = []
        pushText(nameNodes, inner.slice(0, inner.length - suffix.length), nesting + 1)
        const node = makeNode('computedVar')
        node.nameNodes = nameNodes
        node.flags = { ...variableFlags(`_${suffix}`), suffix }
        node.dollar = spanStart !== open
        nodes.push(node)
      } else {
        // a variable's flags are the same for every render, so they are settled here rather than read off the end of its name every time
        const flags = variableFlags(inner)
        const node = makeNode('var')
        node.name = inner
        node.flags = flags
        node.dollar = spanStart !== open
        // only a raw variable can put markup into the page that a further look would parse: any other is text, or is never looked at again
        node.raw = flags.raw
        nodes.push(node)
      }
      cursor = close + 1
      literalFrom = cursor
    }

    if (literalFrom < text.length) pushTextNode(nodes, text.slice(literalFrom))
  }

  // #endregion

  // #region rendering

  const valueTemplates = new Map()
  let valueTemplateCharacters = 0 // how much text the values in valueTemplates hold between them

  // a value that arrived through the model may be a little template in its own right: it can hold {variables}, and a raw one can hold teddy tags. rather than handing the page back to the interpreter, the value is compiled and kept against itself, so a snippet that recurs is compiled once and rendered from then on
  //
  // returns null when the value has to go to the interpreter after all
  function compileValue (text) {
    let nodes = valueTemplates.get(text)
    if (nodes !== undefined) return nodes
    const loadsBefore = loads
    if (HAS_TEDDY_TAGS.test(text) && !isSelfContained(text)) nodes = null
    else nodes = compileTemplate(text)
    // a value that pulled a template in through an include has that template compiled into it, and is not kept, so a change to the template is seen
    if (loads !== loadsBefore || text.length > MAX_KEPT_VALUE_LENGTH) return nodes
    if (valueTemplates.size >= MAX_VALUE_TEMPLATES || valueTemplateCharacters + text.length > MAX_VALUE_TEMPLATE_CHARACTERS) {
      valueTemplates.clear()
      valueTemplateCharacters = 0
    }
    valueTemplates.set(text, nodes)
    valueTemplateCharacters += text.length
    return nodes
  }

  // whether a value's tags open and close within the value, so that it stands on its own
  //
  // a value that opens a construct the surrounding template closes, or closes one the template opened, only means anything joined to that template. teddy renders such a thing because it reparses its own output, and that is the one case a value cannot be compiled on its own
  function isSelfContained (text) {
    const open = []
    for (const match of tagsOutsideUnparsedContent(text)) {
      const [, closing, rawName, rest] = match
      const name = rawName.toLowerCase()
      if (VOID_ELEMENTS.has(name) || rest.trimEnd().endsWith('/')) continue
      if (!closing) open.push(name)
      else if (open[open.length - 1] === name) open.pop()
      else return false // closes something this value never opened
    }
    return open.length === 0
  }

  // a value that turned out to be a template: compiled, then rendered against the model in hand
  //
  // the chain of values being resolved is kept so that a value which comes around again is recognized as a loop in the model rather than chased until something gives out
  function renderValue (text, model, state) {
    if (state.values.includes(text) || state.values.length >= MAX_VALUE_DEPTH) {
      if (params.verbosity > 0) {
        const chain = state.values.concat(text).map(value => JSON.stringify(value.length > 40 ? value.slice(0, 40) + '...' : value))
        console.error(`teddy: a value in the model refers back to itself, so it can never finish resolving, and it has been written out as it stands. the values leading the chain were: ${chain.join(' -> ')}`)
      }
      return text
    }
    // a placeholder for a block teddy held out is markup with quotes of its own, so one that a |p variable left inside an attribute value would end that value early once the value is parsed. each is swapped for a stand-in that parses as plain text and put back once the value has rendered
    const placeholders = []
    let source = text
    if (text.includes('<noteddy id="')) source = text.replace(NOTEDDY_PLACEHOLDER, placeholder => `\ue000${standInSecret}${placeholders.push(placeholder) - 1}\ue000`)
    const nodes = compileValue(source)
    // markup arriving through the model has to make sense on its own. one that opens a teddy tag it does not close, or closes one it did not open, only means something joined to the template it landed in, and a template is no longer reparsed once its values are in place
    if (nodes === null) {
      warn(params, `a variable was given markup that is not complete on its own, so it has been left out. markup coming from the model has to open and close its own tags: ${JSON.stringify(text.length > 120 ? text.slice(0, 120) + '...' : text)}`)
      return ''
    }
    state.values.push(text)
    let out = renderNodes(nodes, model, state)
    state.values.pop()
    if (placeholders.length > 0) out = out.replace(STAND_IN, (whole, index) => placeholders[index])
    return out
  }

  function renderNodes (nodes, model, state) {
    let out = ''
    // the arms of one chain are always consecutive in a node list, so the winner is worked out when the first arm is reached and reused by the rest without any bookkeeping
    let openBranch = null
    let winningArm = -1

    for (const node of nodes) {
      switch (node.type) {
        case 'text':
          out += node.value
          break

        case 'var': {
          // the name is split once for the life of the template rather than on every render
          if (node.path === null) node.path = node.flags.name.split('.')
          const resolved = formatVariable(node.flags, getOrSetObjectByDotNotation(model, node.path))
          // a variable that did not resolve keeps its own text, and the dollar of a ${name} form survives with it because teddy skips that substitution in this case
          if (node.dollar && resolved.skipTemplateLiteralReplacement) out += '$'
          out += writeValue(resolved, node.raw, model, state)
          break
        }

        case 'arm':
          if (node.branch !== openBranch) {
            openBranch = node.branch
            winningArm = pickArm(node.branch, model)
          }
          if (node.index === winningArm) out += renderNodes(node.branch.arms[node.index].body, model, state)
          break

        case 'attrs':
          out += renderNodes(attrsVariant(node, attrsOutcomes(node, model)), model, state)
          if (node.openingTagOnly) break
          out += renderNodes(node.body, model, state)
          out += node.closeTag
          break

        case 'raw':
          out += rawBlock(node, model)
          break

        case 'inline':
          out += inlineBlock(node, model, state)
          break

        case 'computedVar':
          out += computedVariable(renderNodes(node.nameNodes, model, state), node.flags, model, state, node.dollar)
          break

        case 'selection':
          out += renderNodes(node.variants[selectionMarked(node, model) ? 1 : 0], model, state)
          out += renderNodes(node.body, model, state)
          out += node.closeTag
          break

        case 'dynamicInclude':
          out += renderDynamicInclude(node, model, node.bindings.length ? bindArgs(model, node.bindings, node.bindings.map(binding => renderNodes(binding.body, model, state))) : model, state)
          break

        case 'scope': {
          const values = node.bindings.length ? node.bindings.map(binding => renderNodes(binding.body, model, state)) : null
          const scoped = values ? bindArgs(model, node.bindings, values) : model
          const inner = renderNodes(node.body, scoped, state)
          if (node.element === null) {
            out += inner
            break
          }
          // a component is its opening tag, then the shadow root the template rendered into and the fallback copy of it if there is one, then whatever the page put inside it, and then the model it was sent if it asked for one
          out += renderNodes(node.openNodes, model, state) + inner
          if (node.mode !== 'light') out += '</template>'
          if (node.fallbackNodes !== null) out += renderNodes(node.fallbackNodes, scoped, state)
          out += renderNodes(node.lightNodes, model, state) + (node.hydrate ? componentPayload(node, model) : '') + `</${node.element}>`
          break
        }

        case 'loop':
          out += renderLoop(node, model, state)
          break
      }
    }

    return out
  }

  // what a resolved variable actually writes. a |s value that turned out to hold {variables} or teddy tags of its own is a template and is rendered as one, and so is a |t value that holds {variables}; anything else is already finished
  //
  // a variable that did not resolve is left out of this: its text always holds a brace, and treating every missing variable as a template would cost the win for nothing
  function writeValue (resolved, raw, model, state) {
    const text = writePlainValue(resolved, raw)
    return text === NEEDS_MODEL ? renderValue(resolved.text, model, state) : text
  }

  // what a {variable} carrying no flags writes, when that can be answered from the value alone, and undefined when the full path has to work it out
  //
  // undefined is the answer for "ask properly" because it is the cheapest thing a caller can test for, and no value this can say yes to is undefined
  //
  // a plain variable holding a plain string is the overwhelming majority of what a page writes, and for that there is nothing to decide: escape it and write it. answering it here saves working out flags that were settled at compile time, building the object that carries the answer, and asking a second time whether the answer is finished
  //
  // the one scan covers both jobs at once. a value with nothing in it that needs escaping and no braces to hold is finished, and a value that trips the scan is rare enough to be worth going back over
  function quickValue (value) {
    const type = typeof value
    // a string is asked about first because a string is what almost every variable holds, and the two questions it has to answer are answered by the one scan: nothing to escape and no braces to hold means the value is already what it writes
    //
    // the empty string is not checked for: it trips nothing here and writes as itself, which is what the full path would decide too
    if (type === 'string') return QUICK_VALUE_STOP.test(value) ? escapeEntities(value, true) : value
    // a number writes itself and needs no scanning: there is nothing in one to escape and nothing in one that could be teddy code. zero is left to the full path because whether it writes "0" or nothing at all depends on a setting, and so is a NaN, which writes the variable's own text
    if (type === 'number') return value === 0 || Number.isNaN(value) ? undefined : value
    if (type === 'boolean') return value || undefined // false writes the variable's own text
    return undefined
  }

  // what a variable writes when the quick answer did not apply
  //
  // this is one call rather than the half dozen lines of branching it replaces, because those lines sat in the emitted function for every variable on the page and were almost never the ones taken. a shorter function is one v8 will inline into, and the branches are the same branches either way
  //
  // dollar says the variable was written in template literal form. a variable that did not resolve keeps its own text, and the dollar keeps its place in front of it
  function slowValue (flags, value, raw, model, state, dollar) {
    const resolved = formatVariable(flags, value)
    const text = writePlainValue(resolved, raw)
    const written = text === NEEDS_MODEL ? renderValue(resolved.text, model, state) : text
    return dollar && resolved.skipTemplateLiteralReplacement ? '$' + written : written
  }

  // what a resolved variable writes, when that can be answered without a model, and NEEDS_MODEL when it cannot
  //
  // almost every value is finished the moment it is looked up, and the two that are not are a |s or |t value holding a {variable} of its own and a |s value holding teddy markup. emitted code asks this first and only reaches for a model on the rare answer, which is what lets a loop body avoid building one at all
  function writePlainValue (resolved, raw) {
    const text = resolved.text
    if (typeof text !== 'string' || resolved.skipTemplateLiteralReplacement) return text
    if (text.includes('{')) return NEEDS_MODEL
    if (raw && needsAnotherLook(text)) return NEEDS_MODEL
    return text
  }

  // whether a raw value holds anything teddy still has to do something about. a value made only of finished markup and teddy's own placeholders is done
  function needsAnotherLook (text) {
    if (!LOOKS_LIKE_TEDDY.test(text)) return false
    return LOOKS_LIKE_TEDDY.test(text.replace(NOTEDDY_PLACEHOLDER, ''))
  }

  // which combination of a one line if's outcomes this model calls for, as a bitmask
  //
  // valueSets, when given, holds what each conditional's conditions look up already looked up, one array per conditional, which is what a compiled template hands in rather than having the lookups done again
  function attrsOutcomes (node, model, valueSets) {
    let outcomes = 0
    for (let i = 0; i < node.conditionals.length; i++) {
      const conditional = node.conditionals[i]
      if (conditional.checks) {
        if (settleChecks(conditional.checks, model, valueSets ? valueSets[i] : null)) outcomes |= 1 << i
        continue
      }
      // evaluateConditional reduces the array it is handed to booleans as it goes, so a settled condition gets a copy: these have to survive to the next render
      const args = conditional.dynamic ? conditionArgs(conditional.argSources, model) : conditional.args.slice()
      if (evaluateConditional(args, model)) outcomes |= 1 << i
    }
    return outcomes
  }

  // the element's opening tag for one combination of outcomes, worked out the first time a render calls for it and then kept
  function attrsVariant (node, outcomes) {
    let variant = node.variants[outcomes]
    if (variant === undefined) {
      // the opening tag may still hold a {variable} from one of the element's other attributes, so it is split into text and variable slots the same way the rest of the markup is
      variant = []
      pushText(variant, openTagFor(node.openTag, node.closeTag, node.tagName, node.conditionals, outcomes))
      node.variants[outcomes] = variant
    }
    return variant
  }

  // every opening tag a one line if can produce, worked out while the template is compiled so that emitted code can write the tag itself instead of handing the job to the tree walker, which would need a model built for it
  //
  // an element carrying many conditions has too many combinations to write them all out, so those keep the lazy path, which builds only the combination a render actually arrives at
  function attrsVariants (node) {
    const total = 1 << node.conditionals.length
    if (total > MAX_EMITTED_VARIANTS) return null
    const all = []
    for (let outcomes = 0; outcomes < total; outcomes++) all.push(attrsVariant(node, outcomes))
    return all
  }

  // what closes a hydrating component: the shadow root, then the arguments it was rendered with, then the element itself
  //
  // the arguments travel as json in a script the browser will not execute, which is the ordinary way to hand a page some data and needs no permission a strict content security policy withholds. they sit in the light dom rather than the shadow root, so that re-rendering the shadow root does not throw them away
  function componentPayload (node, model) {
    const sent = {}
    for (const raw of node.hydrate) {
      const name = resolveVars(raw, model)
      // a name written out was checked when the template was compiled, so only one that held a {variable} can still turn out to be a path
      if (name !== raw) checkHydrateKey(resolveVars(node.src, model), resolveVars(node.element, model), node.hydrate.join(', '), name)
      sent[name] = getOrSetObjectByDotNotation(model, name)
    }
    // a < is what lets a value end the script early with </script>, or change how the browser reads the rest of it with <!-- or <script, so none is written: \u003c means the same thing to JSON.parse
    const json = holdBraces(JSON.stringify(sent).replace(/</g, '\\u003c'))
    // naming a slot that no component defines is what keeps this out of a default slot: an empty slot attribute means the default slot, the same as writing none at all, while an element naming a slot that is not there is assigned to nothing and rendered nowhere
    return `<script type="application/json" class="teddy-component-model" slot="teddy-component-model">${json}</script>`
  }

  // the model an included template sees: the one the include was reached with, plus its arguments
  function bindArgs (model, bindings, values) {
    const localModel = Object.create(model || null)
    for (let i = 0; i < bindings.length; i++) getOrSetObjectByDotNotation(localModel, resolveVars(bindings[i].name, model), values[i])
    return localModel
  }

  // content exempt from parsing is held out of the markup rather than written into it, because the stray tag sweep at the end of a render reparses the finished page and would strip a teddy tag out of it. the same restoration at the end of the render puts it back
  function rawBlock (node, model) {
    return `<noteddy id="${holdOut(node.value)}"></noteddy>`
  }

  function inlineBlock (node, model, state) {
    const css = lookupVar(node.css, model)
    const js = lookupVar(node.js, model)
    if (css) return `${renderNodes(node.variants[0], model, state)}${holdBraces(css)}</style>`
    if (js) return `${renderNodes(node.variants[1], model, state)}${holdBraces(js)}</script>`
    // teddy drops an inline that names neither
    warn(params, 'an <inline> has no css or js attribute, so it has been removed.', 2)
    return ''
  }

  // whether every brace in a variable's name closes one opened before it in the name and every one opened there is closed, so that the name stays inside the braces written around it
  function bracesPairUp (name) {
    let depth = 0
    for (const character of name) {
      if (character === '{') depth++
      else if (character === '}' && --depth < 0) return false
    }
    return depth === 0
  }

  // a variable whose name was built from other variables: the name is rendered first, then looked up, so {a{b}} with b of X asks the model for aX
  //
  // the flags are the ones the template wrote, worked out when it was compiled. the rendered name is looked up as it stands, so a |s that a value put into it is part of the name rather than a flag, and a name carrying one is not in the model
  //
  // a name that is not in the model is written back as a variable, which a layout taking the page as an argument will parse again. a |s that a value put into the name would be a flag by then, so none is written back. nor is the template's own |s when the braces in the name do not pair up: a value closing the variable early, as x}{evil does, would otherwise point that |s at whatever it liked
  function computedVariable (name, written, model, state, dollar = false) {
    // the variable as it is written back, by formatVariable as much as here
    const match = bracesPairUp(name) ? withoutAnyRawFlag(name) + written.suffix : withoutAnyRawFlag(name + written.suffix)
    const flags = VALID_VARIABLE.test(name) ? { ...written, match, name } : null
    const resolved = flags ? formatVariable(flags, getOrSetObjectByDotNotation(model, name)) : null
    if (!resolved) return `${dollar ? '$' : ''}{${match}}`
    const prefix = dollar && resolved.skipTemplateLiteralReplacement ? '$' : ''
    return prefix + writeValue(resolved, flags.raw, model, state)
  }

  // whether this candidate for a selected-value or checked-value carries one of the values to mark
  //
  // the values are compared as the model has them, so neither a flag on either side nor how a character is spelled in the page makes a difference to whether they match
  function selectionMarked (node, model) {
    // a candidate written inside a loop has had its own value substituted by the time it is compared, so it is compared substituted here too
    const own = resolveVars(node.ownValue, model)
    return node.valueSources.some(({ source, list }) => {
      const values = list === null ? null : lookupVar(list, model)
      // a list marks every candidate whose value is in it
      if (Array.isArray(values) || values instanceof Set) return [...values].some(value => String(value) === own)
      // teddy falls back to the attribute as written when the variable in it resolves to nothing
      return (resolveVars(source, model) || source) === own
    })
  }

  // whether one arm of a conditional chain is the one that applies
  //
  // values, when given, holds what each of the arm's conditions looks up, already looked up, which is what a compiled template hands in rather than having the lookups done again
  function armMatches (arm, model, values) {
    if (arm.kind === 'else') return true
    const inverted = arm.kind === 'unless' || arm.kind === 'elseunless'
    // an arm of a shape settled at compile time is answered without building or reducing anything
    if (arm.checks) {
      const result = settleChecks(arm.checks, model, values)
      return inverted ? !result : result
    }
    const result = evaluateConditional(conditionArgs(arm.attribs, model), model, values)
    return inverted ? !result : result
  }

  function pickArm (branch, model) {
    for (let i = 0; i < branch.arms.length; i++) {
      if (armMatches(branch.arms[i], model, undefined)) return i
    }
    return -1
  }

  // the names a compile time settled set of conditions looks up, in the slots settleChecks reads them from
  function conditionCheckPaths (checks) {
    if (!checks) return null
    if (checks.length === 1) return [checks[0].path]
    return [checks[0].path, null, checks[2].path]
  }

  // the names an arm's conditions look up, in the order evaluateConditional will want them, or null where the entry is a boolean operator rather than a condition
  function armPaths (arm) {
    return arm.attribs.map(([name, value]) => conditionPath(value ? `${name}=${value}` : name))
  }

  // a conditional's conditions in the form evaluateConditional wants them. a joiner is stored with no value and goes in on its own; a condition whose name or value holds a {variable} is resolved against the model
  function conditionArgs (pairs, model) {
    const args = []
    for (const [rawName, rawValue] of pairs) {
      const name = resolveVars(rawName, model)
      const value = resolveVars(rawValue, model)
      args.push(value ? `${name}=${value}` : name)
    }
    return args
  }

  // what a loop walks: its collection's keys when the loop names its key, and the values themselves when it does not
  //
  // an array is walked by index rather than by key, which is both what the values already are and a far cheaper way to read an element than by a key spelled as a string
  function loopWalk (collection, needsKey) {
    if (needsKey) return Object.keys(collection)
    return Array.isArray(collection) ? collection : Object.values(collection)
  }

  // whether what a loop was pointed at can be iterated, given a value already looked up. teddy drops a loop it cannot run rather than leaving its body behind
  function iterable (collection, keyName, valName) {
    if (!collection) {
      warn(params, 'a <loop> has no through attribute, or what it names is not in the model, so it has been removed.', 2)
      return null
    }
    if (!keyName && !valName) {
      warn(params, 'a <loop> has no key or val attribute, so it has been removed.', 2)
      return null
    }
    if (collection instanceof Set) return [...collection]
    // a map's entries are not its properties, so it is walked as an object of them. keys are written into the page as text anyway, so they're made strings
    if (collection instanceof Map) return Object.fromEntries(collection)
    return collection
  }

  // what a loop iterates when its attributes hold {variables} that are only known once there is a model to read them from
  //
  // the key and val names are handed in already resolved, since the caller needs them resolved for every iteration's scope too, and resolving them here as well would do the work twice
  function loopCollection (through, keyName, valName, model) {
    return iterable(lookupVar(through, model), keyName, valName)
  }

  // the model as a loop's body sees it: the model it was reached with, plus this iteration's key and val. emitted code needs this for the helpers it calls, which take a model rather than the javascript variables the emitted code keeps its locals in
  //
  // the enclosing model is reached through the prototype chain rather than copied. a loop of a thousand rows copied the whole model a thousand times, and because every copy started out owning nothing, writing this iteration's names into it also searched it for keys differing only in case each time round. an object made this way owns nothing but those two names, so neither cost is paid; a name holding a dot is left alone because setting one never did anything, and a value of undefined is left unset so that the enclosing model still answers for that name
  //
  // a key or val written with a {variable} in it is resolved by the caller once per loop rather than here once per item
  function loopScope (model, keyName, key, valName, value) {
    const localModel = Object.create(model || null)
    if (keyName && key !== undefined && !keyName.includes('.')) localModel[keyName] = key
    if (valName && value !== undefined && !valName.includes('.')) localModel[valName] = value
    return localModel
  }

  // the compiled body of an <include> whose src, as, or mode is only known once there is a model to read it from, compiled the first time a render asks for that combination and kept against it
  function dynamicBody (node, model, src = resolveVars(node.src, model)) {
    let body = node.compiled.get(src)
    if (body !== undefined) return body
    checkNotCycling(node.stack, src)
    const markup = loadTemplate(src, { confined: true })
    // a name that is not a template is not kept: the model decides what it is, and keeping every name it ever made up would grow without end
    if (markup === null) {
      const nodes = []
      pushTextNode(nodes, missingMarkup(src, escapeEntities(src, true)))
      return nodes
    }
    body = compileTemplate(markup, node.stack.concat(src))
    keepDynamicBody(node, src, body)
    return body
  }

  function keepDynamicBody (node, key, body) {
    if (node.compiled.size >= MAX_DYNAMIC_BODIES) node.compiled.clear()
    node.compiled.set(key, body)
  }

  function renderDynamicInclude (node, model, scoped, state) {
    const src = resolveVars(node.src, model)
    if (node.element === null) return renderNodes(dynamicBody(node, model, src), scoped, state)

    const element = resolveVars(node.element, model)
    const mode = resolveVars(node.mode, model)
    checkElementName(src, element)
    checkMode(src, element, mode)
    const key = `${src}|${element}|${mode}`
    let entry = node.compiled.get(key)
    if (entry === undefined) {
      checkNotCycling(node.stack, src)
      const found = loadTemplate(src, { confined: true })
      const markup = found === null ? missingMarkup(src, escapeEntities(src, true)) : found
      const nextStack = node.stack.concat(src)
      const openNodes = []
      pushText(openNodes, `<${element}${node.openTag}>${mode === 'light' ? '' : '<template shadowrootmode="open">'}`)
      entry = {
        openNodes,
        body: compileTemplate(mode === 'light' ? fallbackMarkup(markup) : markup, nextStack),
        fallbackNodes: mode === 'both' ? compileTemplate(fallbackMarkup(markup), nextStack) : null
      }
      // as for a plain dynamic include, a name that is not a template is not kept
      if (found !== null) keepDynamicBody(node, key, entry)
    }

    let out = renderNodes(entry.openNodes, model, state) + renderNodes(entry.body, scoped, state)
    if (mode !== 'light') out += '</template>'
    if (entry.fallbackNodes !== null) out += renderNodes(entry.fallbackNodes, scoped, state)
    out += renderNodes(node.lightNodes, model, state) + (node.hydrate ? componentPayload(node, model) : '') + `</${element}>`
    return out
  }

  function renderLoop (node, model, state) {
    const keyName = resolveVars(node.keyName, model)
    const valName = resolveVars(node.valName, model)
    const collection = loopCollection(node.through, keyName, valName, model)
    if (!collection) return ''

    let out = ''
    const needsKey = !!keyName
    const items = loopWalk(collection, needsKey)
    for (let i = 0; i < items.length; i++) {
      const key = needsKey ? items[i] : null
      out += renderNodes(node.body, loopScope(model, keyName, key, valName, needsKey ? collection[key] : items[i]), state)
    }
    return out
  }

  // #endregion

  // isSelfContained is returned so the test suite can attack it directly: it decides whether a value that arrived through the model can be compiled, and a wrong answer there is the one mistake in this module that would produce quietly incorrect output rather than a visible failure
  //
  // helpers are what emitted javascript calls into. every one of them is a function the tree walker calls too, so neither way of rendering a template can reach its own conclusion about what the template means
  return {
    compileTemplate,
    renderNodes,
    isSelfContained,
    helpers: {
      node: makeNode,
      get: getOrSetObjectByDotNotation,
      format: formatVariable,
      write: writeValue,
      pick: pickArm,
      quick: quickValue,
      slow: slowValue,
      plain: writePlainValue,
      needs: NEEDS_MODEL,
      arm: armMatches,
      present: valuePresent,
      paths: armPaths,
      checkPaths: conditionCheckPaths,
      outcomes: attrsOutcomes,
      variant: attrsVariant,
      variants: attrsVariants,
      bind: bindArgs,
      payload: componentPayload,
      render: renderNodes,
      raw: rawBlock,
      inline: inlineBlock,
      computed: computedVariable,
      marked: selectionMarked,
      dynamic: renderDynamicInclude,
      iterable,
      walk: loopWalk,
      collection: loopCollection,
      scope: loopScope,
      vars: resolveVars
    }
  }
}
