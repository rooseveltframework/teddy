# Templating engine benchmarks

These benchmarks were ran on the following hardware:

| | |
| --- | --- |
| Node | v26.9.0 (V8 14.6.202.34-node.32) |
| Platform | Linux 7.0.0-48-generic x64 |
| CPU | AMD Ryzen 9 9900X 12-Core Processor, 24 cores |
| Memory | 121 GB |
| Time per measurement | 1000 ms |
| Process isolation | one child process per measurement |

## Overall

### In Node, cached

Geometric mean of the per scenario ratios to Teddy.

| Engine | Scenarios | vs Teddy |
| --- | --: | --- |
| Teddy | 6 | same |
| Pug | 6 | 1.28× slower |
| Eta | 6 | 1.31× slower |
| Squirrelly | 6 | 1.39× slower |
| Marko | 6 | 1.68× slower |
| doT | 6 | 2.72× slower |
| art-template | 6 | 2.96× slower |
| Dust.js | 6 | 5.86× slower |
| Handlebars | 6 | 6.41× slower |
| Lodash template | 6 | 7.58× slower |
| Mustache | 6 | 9.24× slower |
| Nunjucks | 6 | 10.23× slower |
| EJS | 6 | 18.01× slower |
| LiquidJS | 6 | 96.11× slower |
| PHP (node-php-runner) | 6 | 3229.63× slower |

### In Node, cold

Geometric mean of the per scenario ratios to Teddy.

| Engine | Scenarios | vs Teddy |
| --- | --: | --- |
| doT | 6 | 13.87× faster |
| Eta | 6 | 12.04× faster |
| Squirrelly | 6 | 9.27× faster |
| art-template | 6 | 3.90× faster |
| EJS | 6 | 3.68× faster |
| Mustache | 6 | 3.66× faster |
| Lodash template | 6 | 3.42× faster |
| Handlebars | 6 | 1.50× faster |
| Nunjucks | 6 | 1.44× faster |
| Dust.js | 6 | 1.34× faster |
| Teddy | 6 | same |
| LiquidJS | 6 | 1.12× slower |
| Pug | 6 | 2.84× slower |
| Marko | 6 | 4.81× slower |
| PHP (node-php-runner) | 6 | 17.59× slower |

### In a browser, cached

Ratios to **Teddy (emitted js)**. Teddy is listed twice because it is the only engine here that renders two different ways: from emitted JavaScript, or by walking a node tree with no build step. [The detail below](#in-a-browser-cached-chromium) says more about both.

| Engine | Scenarios | vs Teddy |
| --- | --: | --- |
| Teddy (emitted js) | 6 | same |
| Pug | 6 | 1.21× slower |
| Eta | 6 | 1.27× slower |
| Squirrelly | 6 | 1.40× slower |
| Marko | 6 | 1.66× slower |
| doT | 6 | 1.91× slower |
| art-template | 6 | 2.42× slower |
| Dust.js | 6 | 4.00× slower |
| Handlebars | 6 | 5.31× slower |
| Mustache | 6 | 6.17× slower |
| Lodash template | 6 | 6.28× slower |
| Teddy (tree walk) | 6 | 6.52× slower |
| Nunjucks | 6 | 7.03× slower |
| EJS | 6 | 13.21× slower |
| LiquidJS | 6 | 201.40× slower |
| PHP (node-php-runner) | 0 | cannot run client-side |

### In a browser, cold

Geometric mean of the per scenario ratios to Teddy.

| Engine | Scenarios | vs Teddy |
| --- | --: | --- |
| doT | 6 | 15.21× faster |
| Eta | 6 | 9.85× faster |
| Squirrelly | 6 | 6.99× faster |
| Lodash template | 6 | 5.55× faster |
| art-template | 6 | 3.87× faster |
| EJS | 6 | 3.65× faster |
| Mustache | 6 | 2.82× faster |
| Nunjucks | 6 | 1.69× faster |
| Dust.js | 6 | 1.25× faster |
| Handlebars | 6 | 1.23× faster |
| Teddy | 6 | same |
| LiquidJS | 6 | 2.81× slower |
| Pug | 0 | compiles ahead of time |
| Marko | 0 | compiles ahead of time |
| PHP (node-php-runner) | 0 | cannot run client-side |

## cached (render only, template already compiled)

### Variables

28 interpolations, one of them escaped html and one of them raw html. Measures the cost of looking a value up in the model and writing it out.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| art-template | 4.13.4 | 1,489,744 | 6.9e-4 | 0.2 | 1.61× faster | 1,259 |
| Teddy | 2.3.5 | 926,357 | 1.1e-3 | 0.1 | same | 1,258 |
| Marko | 6.5.2 | 790,783 | 1.3e-3 | 0.7 | 1.17× slower | 1,140 |
| Eta | 4.6.0 | 777,338 | 1.3e-3 | 0.1 | 1.19× slower | 1,258 |
| Pug | 3.0.4 | 720,393 | 1.4e-3 | 0.2 | 1.29× slower | 1,158 |
| Squirrelly | 9.1.1 | 702,603 | 1.4e-3 | 0.1 | 1.32× slower | 1,258 |
| doT | 1.1.3 | 473,093 | 2.1e-3 | 0.1 | 1.96× slower | 1,275 |
| Handlebars | 4.7.10 | 413,884 | 2.4e-3 | 0.1 | 2.24× slower | 1,258 |
| Nunjucks | 3.2.4 | 359,769 | 2.8e-3 | 0.1 | 2.57× slower | 1,258 |
| Dust.js | 3.0.1 | 286,885 | 3.5e-3 | 0.1 | 3.23× slower | 1,258 |
| Lodash template | 4.18.1 | 283,999 | 3.5e-3 | 0.1 | 3.26× slower | 1,258 |
| Mustache | 4.2.0 | 182,916 | 5.5e-3 | 0.1 | 5.06× slower | 1,278 |
| EJS | 7.0.2 | 149,088 | 6.7e-3 | 0.1 | 6.21× slower | 1,258 |
| LiquidJS | 10.30.1 | 27,623 | 0.037 | 0.2 | 33.54× slower | 1,258 |
| PHP (node-php-runner) | 2.0.0 | 126 | 7.95 | 1.3 | 7332.99× slower | 1,258 |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Squirrelly | 9.1.1 | 12,202,859 | 8.6e-5 | 1.3 | 1.37× faster | 478 |
| Eta | 4.6.0 | 11,979,785 | 9.1e-5 | 2.1 | 1.35× faster | 478 |
| art-template | 4.13.4 | 11,892,666 | 8.9e-5 | 1.4 | 1.34× faster | 492 |
| Pug | 3.0.4 | 11,517,081 | 9.4e-5 | 1.8 | 1.29× faster | 410 |
| Teddy | 2.3.5 | 8,897,810 | 1.2e-4 | 1.4 | same | 516 |
| doT | 1.1.3 | 6,127,514 | 1.7e-4 | 0.1 | 1.45× slower | 492 |
| Marko | 6.5.2 | 2,985,093 | 3.6e-4 | 1.3 | 2.98× slower | 392 |
| Nunjucks | 3.2.4 | 1,440,712 | 7.1e-4 | 0.2 | 6.18× slower | 492 |
| Dust.js | 3.0.1 | 1,109,426 | 9.2e-4 | 0.2 | 8.02× slower | 516 |
| Lodash template | 4.18.1 | 623,420 | 1.6e-3 | 0.1 | 14.27× slower | 492 |
| Mustache | 4.2.0 | 617,935 | 1.6e-3 | 0.1 | 14.40× slower | 454 |
| Handlebars | 4.7.10 | 589,221 | 1.7e-3 | 0.2 | 15.10× slower | 453 |
| EJS | 7.0.2 | 440,374 | 2.3e-3 | 0.1 | 20.21× slower | 492 |
| LiquidJS | 10.30.1 | 69,229 | 0.015 | 0.2 | 128.53× slower | 492 |
| PHP (node-php-runner) | 2.0.0 | 127 | 7.91 | 1.3 | 70049.53× slower | 478 |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 2.3.5 | 342,277 | 3.0e-3 | 0.2 | same | 11,795 |
| art-template | 4.13.4 | 297,992 | 3.5e-3 | 0.8 | 1.15× slower | 11,627 |
| Eta | 4.6.0 | 274,119 | 3.8e-3 | 0.4 | 1.25× slower | 11,425 |
| Pug | 3.0.4 | 245,667 | 4.2e-3 | 0.2 | 1.39× slower | 7,782 |
| Squirrelly | 9.1.1 | 210,778 | 4.8e-3 | 0.2 | 1.62× slower | 11,425 |
| Marko | 6.5.2 | 196,158 | 5.3e-3 | 0.4 | 1.74× slower | 7,474 |
| doT | 1.1.3 | 98,276 | 0.010 | 0.2 | 3.48× slower | 11,627 |
| Handlebars | 4.7.10 | 54,785 | 0.019 | 0.2 | 6.25× slower | 10,121 |
| Dust.js | 3.0.1 | 50,818 | 0.020 | 0.1 | 6.74× slower | 11,627 |
| Mustache | 4.2.0 | 46,052 | 0.022 | 0.2 | 7.43× slower | 10,121 |
| Lodash template | 4.18.1 | 44,034 | 0.023 | 0.2 | 7.77× slower | 11,627 |
| Nunjucks | 3.2.4 | 21,150 | 0.048 | 0.2 | 16.18× slower | 11,627 |
| EJS | 7.0.2 | 20,428 | 0.049 | 0.1 | 16.76× slower | 11,627 |
| LiquidJS | 10.30.1 | 2,800 | 0.359 | 0.3 | 122.26× slower | 11,627 |
| PHP (node-php-runner) | 2.0.0 | 118 | 8.56 | 2.2 | 2905.12× slower | 11,425 |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 2.3.5 | 11,852 | 0.087 | 0.6 | same | 238,758 |
| Eta | 4.6.0 | 9,145 | 0.111 | 0.5 | 1.30× slower | 237,757 |
| art-template | 4.13.4 | 8,921 | 0.114 | 0.4 | 1.33× slower | 238,758 |
| Marko | 6.5.2 | 8,231 | 0.124 | 0.5 | 1.44× slower | 156,732 |
| Pug | 3.0.4 | 7,813 | 0.131 | 0.6 | 1.52× slower | 156,734 |
| Squirrelly | 9.1.1 | 7,609 | 0.133 | 0.4 | 1.56× slower | 237,757 |
| doT | 1.1.3 | 3,206 | 0.315 | 0.5 | 3.70× slower | 238,758 |
| Handlebars | 4.7.10 | 3,120 | 0.329 | 0.8 | 3.80× slower | 233,753 |
| Lodash template | 4.18.1 | 2,043 | 0.492 | 0.4 | 5.80× slower | 238,758 |
| Dust.js | 3.0.1 | 2,040 | 0.494 | 0.4 | 5.81× slower | 238,758 |
| Mustache | 4.2.0 | 1,590 | 0.635 | 0.6 | 7.46× slower | 233,753 |
| Nunjucks | 3.2.4 | 1,369 | 0.735 | 0.6 | 8.66× slower | 238,758 |
| EJS | 7.0.2 | 798 | 1.25 | 0.2 | 14.85× slower | 238,758 |
| LiquidJS | 10.30.1 | 102 | 9.82 | 0.6 | 116.30× slower | 238,758 |
| PHP (node-php-runner) | 2.0.0 | 54.8 | 18.33 | 2.0 | 216.21× slower | 237,757 |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 2.3.5 | 261,272 | 3.9e-3 | 0.2 | same | 10,958 |
| Pug | 3.0.4 | 181,236 | 5.6e-3 | 0.2 | 1.44× slower | 8,611 |
| Marko | 6.5.2 | 164,938 | 6.1e-3 | 0.2 | 1.58× slower | 8,247 |
| Squirrelly | 9.1.1 | 147,284 | 6.9e-3 | 0.2 | 1.77× slower | 10,672 |
| Eta | 4.6.0 | 131,060 | 7.8e-3 | 0.2 | 1.99× slower | 10,672 |
| doT | 1.1.3 | 78,272 | 0.013 | 0.1 | 3.34× slower | 10,931 |
| Dust.js | 3.0.1 | 40,733 | 0.025 | 0.2 | 6.41× slower | 10,883 |
| Lodash template | 4.18.1 | 25,626 | 0.039 | 0.1 | 10.20× slower | 10,883 |
| Handlebars | 4.7.10 | 25,279 | 0.040 | 0.2 | 10.34× slower | 11,648 |
| Mustache | 4.2.0 | 19,580 | 0.051 | 0.1 | 13.34× slower | 11,708 |
| Nunjucks | 3.2.4 | 7,844 | 0.139 | 2.3 | 33.31× slower | 10,883 |
| EJS | 7.0.2 | 7,114 | 0.141 | 0.1 | 36.72× slower | 10,883 |
| art-template | 4.13.4 | 7,066 | 0.147 | 1.3 | 36.98× slower | 10,883 |
| LiquidJS | 10.30.1 | 2,268 | 0.443 | 0.3 | 115.18× slower | 10,883 |
| PHP (node-php-runner) | 2.0.0 | 117 | 8.58 | 1.1 | 2235.18× slower | 10,672 |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 2.3.5 | 178,244 | 5.7e-3 | 0.2 | same | 17,397 |
| Pug | 3.0.4 | 121,912 | 8.3e-3 | 0.2 | 1.46× slower | 11,824 |
| Marko | 6.5.2 | 108,433 | 9.3e-3 | 0.2 | 1.64× slower | 11,438 |
| Squirrelly | 9.1.1 | 104,897 | 9.7e-3 | 0.2 | 1.70× slower | 17,067 |
| Eta | 4.6.0 | 102,163 | 9.9e-3 | 0.2 | 1.74× slower | 17,067 |
| doT | 1.1.3 | 53,236 | 0.019 | 0.1 | 3.35× slower | 17,364 |
| Dust.js | 3.0.1 | 28,513 | 0.035 | 0.2 | 6.25× slower | 17,328 |
| Handlebars | 4.7.10 | 21,276 | 0.048 | 0.2 | 8.38× slower | 18,765 |
| Lodash template | 4.18.1 | 20,077 | 0.050 | 0.1 | 8.88× slower | 17,308 |
| Mustache | 4.2.0 | 15,479 | 0.065 | 0.2 | 11.52× slower | 18,837 |
| Nunjucks | 3.2.4 | 11,520 | 0.101 | 3.0 | 15.47× slower | 17,308 |
| art-template | 4.13.4 | 6,999 | 0.148 | 1.2 | 25.47× slower | 17,308 |
| EJS | 7.0.2 | 5,993 | 0.167 | 0.2 | 29.74× slower | 17,308 |
| LiquidJS | 10.30.1 | 1,597 | 0.628 | 0.3 | 111.65× slower | 17,308 |
| PHP (node-php-runner) | 2.0.0 | 113 | 8.86 | 1.2 | 1573.57× slower | 17,067 |

## cold (compile and render together, engine cache off)

### Variables

28 interpolations, one of them escaped html and one of them raw html. Measures the cost of looking a value up in the model and writing it out.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 42,443 | 0.024 | 0.2 | 12.16× faster | 1,275 |
| EJS | 7.0.2 | 29,331 | 0.035 | 0.2 | 8.40× faster | 1,258 |
| Eta | 4.6.0 | 22,971 | 0.044 | 0.2 | 6.58× faster | 1,258 |
| Squirrelly | 9.1.1 | 17,509 | 0.058 | 0.2 | 5.01× faster | 1,258 |
| art-template | 4.13.4 | 14,393 | 0.071 | 0.6 | 4.12× faster | 1,259 |
| Mustache | 4.2.0 | 10,566 | 0.096 | 0.3 | 3.03× faster | 1,278 |
| Lodash template | 4.18.1 | 9,968 | 0.104 | 1.5 | 2.85× faster | 1,258 |
| LiquidJS | 10.30.1 | 8,140 | 0.127 | 1.0 | 2.33× faster | 1,258 |
| Nunjucks | 3.2.4 | 7,839 | 0.129 | 0.3 | 2.24× faster | 1,258 |
| Teddy | 2.3.5 | 3,492 | 0.293 | 0.8 | same | 1,258 |
| Handlebars | 4.7.10 | 2,955 | 0.342 | 0.4 | 1.18× slower | 1,258 |
| Dust.js | 3.0.1 | 2,212 | 0.454 | 0.3 | 1.58× slower | 1,258 |
| Pug | 3.0.4 | 489 | 2.05 | 0.6 | 7.15× slower | 1,158 |
| Marko | 6.5.2 | 462 | 2.43 | 9.5 | 7.57× slower | 1,140 |
| PHP (node-php-runner) | 2.0.0 | 107 | 9.35 | 1.0 | 32.56× slower | 1,258 |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 51,671 | 0.020 | 0.1 | 43.58× faster | 492 |
| EJS | 7.0.2 | 40,952 | 0.025 | 0.2 | 34.54× faster | 492 |
| Eta | 4.6.0 | 25,726 | 0.039 | 0.2 | 21.70× faster | 478 |
| art-template | 4.13.4 | 20,064 | 0.051 | 0.5 | 16.92× faster | 492 |
| Squirrelly | 9.1.1 | 18,989 | 0.053 | 0.2 | 16.01× faster | 478 |
| LiquidJS | 10.30.1 | 13,932 | 0.076 | 1.3 | 11.75× faster | 492 |
| Lodash template | 4.18.1 | 11,017 | 0.094 | 1.3 | 9.29× faster | 492 |
| Mustache | 4.2.0 | 9,777 | 0.103 | 0.2 | 8.25× faster | 454 |
| Nunjucks | 3.2.4 | 6,843 | 0.147 | 0.2 | 5.77× faster | 492 |
| Handlebars | 4.7.10 | 2,987 | 0.338 | 0.5 | 2.52× faster | 453 |
| Dust.js | 3.0.1 | 2,298 | 0.436 | 0.3 | 1.94× faster | 516 |
| Teddy | 2.3.5 | 1,186 | 0.861 | 1.1 | same | 516 |
| Pug | 3.0.4 | 870 | 1.16 | 0.6 | 1.36× slower | 410 |
| Marko | 6.5.2 | 324 | 3.44 | 9.8 | 3.66× slower | 392 |
| PHP (node-php-runner) | 2.0.0 | 106 | 9.43 | 1.4 | 11.14× slower | 478 |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 35,358 | 0.029 | 0.3 | 13.03× faster | 11,627 |
| art-template | 4.13.4 | 26,072 | 0.040 | 0.7 | 9.61× faster | 11,627 |
| Eta | 4.6.0 | 25,818 | 0.040 | 0.4 | 9.51× faster | 11,425 |
| Squirrelly | 9.1.1 | 19,062 | 0.054 | 0.4 | 7.02× faster | 11,425 |
| EJS | 7.0.2 | 14,970 | 0.067 | 0.2 | 5.52× faster | 11,627 |
| Mustache | 4.2.0 | 10,342 | 0.099 | 0.5 | 3.81× faster | 10,121 |
| Lodash template | 4.18.1 | 7,931 | 0.131 | 1.2 | 2.92× faster | 11,627 |
| Nunjucks | 3.2.4 | 6,656 | 0.153 | 0.5 | 2.45× faster | 11,627 |
| Handlebars | 4.7.10 | 4,452 | 0.235 | 1.1 | 1.64× faster | 10,121 |
| Dust.js | 3.0.1 | 2,732 | 0.368 | 0.3 | 1.01× faster | 11,627 |
| Teddy | 2.3.5 | 2,714 | 0.379 | 0.9 | same | 11,795 |
| LiquidJS | 10.30.1 | 2,298 | 0.444 | 0.8 | 1.18× slower | 11,627 |
| Pug | 3.0.4 | 835 | 1.21 | 0.9 | 3.25× slower | 7,782 |
| Marko | 6.5.2 | 622 | 1.81 | 9.0 | 4.36× slower | 7,474 |
| PHP (node-php-runner) | 2.0.0 | 103 | 9.78 | 1.4 | 26.45× slower | 11,425 |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| art-template | 4.13.4 | 6,951 | 0.146 | 0.5 | 2.41× faster | 238,758 |
| Eta | 4.6.0 | 6,889 | 0.149 | 0.6 | 2.39× faster | 237,757 |
| Squirrelly | 9.1.1 | 5,585 | 0.185 | 0.7 | 1.94× faster | 237,757 |
| doT | 1.1.3 | 2,991 | 0.339 | 0.5 | 1.04× faster | 238,758 |
| Teddy | 2.3.5 | 2,884 | 0.361 | 1.1 | same | 238,758 |
| Handlebars | 4.7.10 | 2,124 | 0.477 | 0.6 | 1.36× slower | 233,753 |
| Lodash template | 4.18.1 | 1,361 | 1.09 | 13.1 | 2.12× slower | 238,758 |
| Mustache | 4.2.0 | 1,350 | 0.748 | 0.6 | 2.14× slower | 233,753 |
| Nunjucks | 3.2.4 | 1,211 | 0.829 | 0.4 | 2.38× slower | 238,758 |
| Dust.js | 3.0.1 | 1,148 | 0.875 | 0.5 | 2.51× slower | 238,758 |
| Pug | 3.0.4 | 854 | 1.19 | 1.0 | 3.38× slower | 156,734 |
| EJS | 7.0.2 | 783 | 1.28 | 0.3 | 3.68× slower | 238,758 |
| Marko | 6.5.2 | 720 | 1.49 | 3.4 | 4.01× slower | 156,732 |
| LiquidJS | 10.30.1 | 102 | 9.77 | 0.8 | 28.13× slower | 238,758 |
| PHP (node-php-runner) | 2.0.0 | 51.8 | 19.39 | 1.8 | 55.72× slower | 237,757 |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 27,257 | 0.037 | 0.2 | 21.64× faster | 10,931 |
| Eta | 4.6.0 | 26,058 | 0.039 | 0.1 | 20.69× faster | 10,672 |
| Squirrelly | 9.1.1 | 20,777 | 0.049 | 0.2 | 16.49× faster | 10,672 |
| Mustache | 4.2.0 | 6,386 | 0.157 | 0.2 | 5.07× faster | 11,708 |
| Lodash template | 4.18.1 | 5,503 | 0.186 | 1.0 | 4.37× faster | 10,883 |
| Dust.js | 3.0.1 | 3,401 | 0.297 | 0.4 | 2.70× faster | 10,883 |
| Handlebars | 4.7.10 | 1,947 | 0.519 | 0.5 | 1.55× faster | 11,648 |
| EJS | 7.0.2 | 1,817 | 0.552 | 0.3 | 1.44× faster | 10,883 |
| Teddy | 2.3.5 | 1,260 | 0.805 | 0.8 | same | 10,958 |
| art-template | 4.13.4 | 1,127 | 0.899 | 0.9 | 1.12× slower | 10,883 |
| LiquidJS | 10.30.1 | 616 | 1.63 | 0.4 | 2.04× slower | 10,883 |
| Nunjucks | 3.2.4 | 550 | 1.83 | 0.6 | 2.29× slower | 10,883 |
| Pug | 3.0.4 | 453 | 2.21 | 0.4 | 2.78× slower | 8,611 |
| Marko | 6.5.2 | 166 | 6.28 | 3.7 | 7.60× slower | 8,247 |
| PHP (node-php-runner) | 2.0.0 | 97.9 | 10.26 | 1.7 | 12.86× slower | 10,672 |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 18,976 | 0.054 | 0.3 | 45.91× faster | 17,364 |
| Eta | 4.6.0 | 18,737 | 0.054 | 0.2 | 45.33× faster | 17,067 |
| Squirrelly | 9.1.1 | 14,511 | 0.069 | 0.2 | 35.11× faster | 17,067 |
| Mustache | 4.2.0 | 4,369 | 0.231 | 0.3 | 10.57× faster | 18,837 |
| Lodash template | 4.18.1 | 4,139 | 0.247 | 0.8 | 10.01× faster | 17,308 |
| Dust.js | 3.0.1 | 1,799 | 0.557 | 0.3 | 4.35× faster | 17,328 |
| EJS | 7.0.2 | 1,632 | 0.618 | 0.5 | 3.95× faster | 17,308 |
| Handlebars | 4.7.10 | 1,169 | 0.859 | 0.4 | 2.83× faster | 18,765 |
| art-template | 4.13.4 | 1,010 | 1.00 | 0.8 | 2.44× faster | 17,308 |
| Nunjucks | 3.2.4 | 620 | 1.63 | 0.9 | 1.50× faster | 17,308 |
| LiquidJS | 10.30.1 | 529 | 1.89 | 0.4 | 1.28× faster | 17,308 |
| Teddy | 2.3.5 | 413 | 2.44 | 1.1 | same | 17,397 |
| Pug | 3.0.4 | 234 | 4.28 | 0.6 | 1.76× slower | 11,824 |
| Marko | 6.5.2 | 123 | 8.71 | 9.0 | 3.37× slower | 11,438 |
| PHP (node-php-runner) | 2.0.0 | 95.8 | 10.48 | 1.4 | 4.32× slower | 17,067 |

## In a browser, cached (chromium)

The same scenarios rendered inside a real browser rather than in Node, timing rendering only. A browser has no filesystem, so every template and partial is handed to the engine up front.

**Teddy is listed twice, and it is the only engine here that is.** Every other engine in this table renders one way: it turns a template into a JavaScript function and calls it. Teddy can do that, and it can also render by walking the node tree its compiler built, without writing any JavaScript at all. Those are two different renderers, not two ways of arriving at the same one, which is why the route changes the number for Teddy and for nobody else. Both rows are real ways to run it, and which one an app gets depends on whether it has a build step:

- **Teddy (emitted js)** is the emitted JavaScript, written out by `teddy.precompile()` in Node and loaded as a script. Faster, and it needs a build step and a known set of templates.
- **Teddy (tree walk)** is what a page gets with no build step at all: drop in the browser build and render. It is also the only thing that can render a template that does not exist until runtime, which is what a live editor or a template fetched from a server needs.

Ratios are against **Teddy (emitted js)**, since that is the like for like against the other engines here, all of which are running a compiled function too.

### Variables

28 interpolations, one of them escaped html and one of them raw html. Measures the cost of looking a value up in the model and writing it out.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| art-template | in page | 1,342,033 | 7.5e-4 | 1.34× faster | 1,259 |
| Pug | ahead of time | 1,038,001 | 9.6e-4 | 1.04× faster | 1,158 |
| Teddy (emitted js) | ahead of time | 999,519 | 1.0e-3 | same | 1,258 |
| Eta | in page | 894,358 | 1.1e-3 | 1.12× slower | 1,258 |
| Squirrelly | in page | 851,137 | 1.2e-3 | 1.17× slower | 1,258 |
| Marko | ahead of time | 825,714 | 1.2e-3 | 1.21× slower | 1,140 |
| doT | in page | 651,759 | 1.5e-3 | 1.53× slower | 1,275 |
| Handlebars | in page | 484,997 | 2.1e-3 | 2.06× slower | 1,258 |
| Teddy (tree walk) | in page | 448,318 | 2.2e-3 | 2.23× slower | 1,258 |
| Nunjucks | in page | 427,987 | 2.3e-3 | 2.34× slower | 1,258 |
| Dust.js | in page | 368,792 | 2.7e-3 | 2.71× slower | 1,258 |
| Lodash template | in page | 351,739 | 2.8e-3 | 2.84× slower | 1,258 |
| Mustache | in page | 304,008 | 3.3e-3 | 3.29× slower | 1,278 |
| EJS | in page | 183,191 | 5.5e-3 | 5.46× slower | 1,258 |
| LiquidJS | in page | 14,652 | 0.068 | 68.22× slower | 1,258 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Squirrelly | in page | 6,927,734 | 1.4e-4 | 1.33× faster | 478 |
| Eta | in page | 6,811,684 | 1.5e-4 | 1.31× faster | 478 |
| art-template | in page | 6,791,136 | 1.5e-4 | 1.30× faster | 492 |
| Pug | ahead of time | 6,758,020 | 1.5e-4 | 1.30× faster | 410 |
| doT | in page | 5,725,660 | 1.7e-4 | 1.10× faster | 492 |
| Teddy (emitted js) | ahead of time | 5,208,037 | 1.9e-4 | same | 516 |
| Marko | ahead of time | 2,906,333 | 3.4e-4 | 1.79× slower | 392 |
| Nunjucks | in page | 1,481,862 | 6.7e-4 | 3.51× slower | 492 |
| Dust.js | in page | 1,208,391 | 8.3e-4 | 4.31× slower | 516 |
| Teddy (tree walk) | in page | 880,733 | 1.1e-3 | 5.91× slower | 516 |
| Mustache | in page | 775,971 | 1.3e-3 | 6.71× slower | 454 |
| Lodash template | in page | 708,723 | 1.4e-3 | 7.35× slower | 492 |
| Handlebars | in page | 651,206 | 1.5e-3 | 8.00× slower | 453 |
| EJS | in page | 513,085 | 1.9e-3 | 10.15× slower | 492 |
| LiquidJS | in page | 32,940 | 0.030 | 158.11× slower | 492 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 379,821 | 2.6e-3 | same | 11,795 |
| art-template | in page | 332,340 | 3.0e-3 | 1.14× slower | 11,627 |
| Eta | in page | 314,554 | 3.2e-3 | 1.21× slower | 11,425 |
| Pug | ahead of time | 263,711 | 3.8e-3 | 1.44× slower | 7,782 |
| Squirrelly | in page | 214,765 | 4.7e-3 | 1.77× slower | 11,425 |
| Marko | ahead of time | 175,525 | 5.7e-3 | 2.16× slower | 7,474 |
| doT | in page | 151,488 | 6.6e-3 | 2.51× slower | 11,627 |
| Dust.js | in page | 87,645 | 0.011 | 4.33× slower | 11,627 |
| Handlebars | in page | 62,828 | 0.016 | 6.05× slower | 10,121 |
| Mustache | in page | 62,112 | 0.016 | 6.12× slower | 10,121 |
| Lodash template | in page | 48,982 | 0.020 | 7.75× slower | 11,627 |
| Nunjucks | in page | 31,071 | 0.032 | 12.22× slower | 11,627 |
| Teddy (tree walk) | in page | 29,503 | 0.034 | 12.87× slower | 11,795 |
| EJS | in page | 24,316 | 0.041 | 15.62× slower | 11,627 |
| LiquidJS | in page | 1,470 | 0.680 | 258.34× slower | 11,627 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 11,982 | 0.083 | same | 238,758 |
| Eta | in page | 9,814 | 0.102 | 1.22× slower | 237,757 |
| art-template | in page | 8,974 | 0.111 | 1.34× slower | 238,758 |
| Pug | ahead of time | 8,252 | 0.121 | 1.45× slower | 156,734 |
| Marko | ahead of time | 7,871 | 0.127 | 1.52× slower | 156,732 |
| Squirrelly | in page | 7,679 | 0.130 | 1.56× slower | 237,757 |
| doT | in page | 4,738 | 0.211 | 2.53× slower | 238,758 |
| Handlebars | in page | 3,658 | 0.273 | 3.28× slower | 233,753 |
| Dust.js | in page | 3,053 | 0.328 | 3.92× slower | 238,758 |
| Teddy (tree walk) | in page | 2,399 | 0.417 | 5.00× slower | 238,758 |
| Lodash template | in page | 2,346 | 0.426 | 5.11× slower | 238,758 |
| Mustache | in page | 2,264 | 0.442 | 5.29× slower | 233,753 |
| Nunjucks | in page | 2,106 | 0.475 | 5.69× slower | 238,758 |
| EJS | in page | 973 | 1.03 | 12.32× slower | 238,758 |
| LiquidJS | in page | 53.6 | 18.65 | 223.42× slower | 238,758 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 285,560 | 3.5e-3 | same | 10,958 |
| Pug | ahead of time | 199,349 | 5.0e-3 | 1.43× slower | 8,611 |
| Marko | ahead of time | 161,401 | 6.2e-3 | 1.77× slower | 8,247 |
| Squirrelly | in page | 153,581 | 6.5e-3 | 1.86× slower | 10,672 |
| Eta | in page | 144,902 | 6.9e-3 | 1.97× slower | 10,672 |
| doT | in page | 119,569 | 8.4e-3 | 2.39× slower | 10,931 |
| Dust.js | in page | 61,441 | 0.016 | 4.65× slower | 10,883 |
| Mustache | in page | 31,008 | 0.032 | 9.21× slower | 11,708 |
| Lodash template | in page | 30,773 | 0.032 | 9.28× slower | 10,883 |
| Handlebars | in page | 30,705 | 0.033 | 9.30× slower | 11,648 |
| Teddy (tree walk) | in page | 27,178 | 0.037 | 10.51× slower | 10,958 |
| Nunjucks | in page | 17,494 | 0.057 | 16.32× slower | 10,883 |
| art-template | in page | 15,539 | 0.064 | 18.38× slower | 10,883 |
| EJS | in page | 11,594 | 0.086 | 24.63× slower | 10,883 |
| LiquidJS | in page | 813 | 1.23 | 351.16× slower | 10,883 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 187,510 | 5.3e-3 | same | 17,397 |
| Pug | ahead of time | 133,517 | 7.5e-3 | 1.40× slower | 11,824 |
| Marko | ahead of time | 114,151 | 8.8e-3 | 1.64× slower | 11,438 |
| Squirrelly | in page | 111,393 | 9.0e-3 | 1.68× slower | 17,067 |
| Eta | in page | 111,080 | 9.0e-3 | 1.69× slower | 17,067 |
| doT | in page | 81,418 | 0.012 | 2.30× slower | 17,364 |
| Dust.js | in page | 42,265 | 0.024 | 4.44× slower | 17,328 |
| Handlebars | in page | 25,444 | 0.039 | 7.37× slower | 18,765 |
| Lodash template | in page | 23,503 | 0.043 | 7.98× slower | 17,308 |
| Mustache | in page | 22,435 | 0.045 | 8.36× slower | 18,837 |
| Teddy (tree walk) | in page | 21,829 | 0.046 | 8.59× slower | 17,397 |
| art-template | in page | 15,009 | 0.067 | 12.49× slower | 17,308 |
| Nunjucks | in page | 14,435 | 0.069 | 12.99× slower | 17,308 |
| EJS | in page | 9,252 | 0.108 | 20.27× slower | 17,308 |
| LiquidJS | in page | 614 | 1.63 | 305.32× slower | 17,308 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

Engines with nothing a browser can run:

- **PHP (node-php-runner)**: not a javascript engine, so there is nothing a browser can run either way

## In a browser, cold (chromium)

The same scenarios in a browser, timing the compile and one render together, with whatever the engine kept from last time dropped first. This is the browser's answer to the cold mode above: what the first render of a template costs. Only engines that can compile in a browser at all appear, which is what leaves Pug and Marko out of it.

### Variables

28 interpolations, one of them escaped html and one of them raw html. Measures the cost of looking a value up in the model and writing it out.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 112,466 | 8.9e-3 | 15.39× faster | 1,275 |
| EJS | 42,643 | 0.023 | 5.84× faster | 1,258 |
| Eta | 40,727 | 0.025 | 5.57× faster | 1,258 |
| Lodash template | 33,275 | 0.030 | 4.55× faster | 1,258 |
| Squirrelly | 29,285 | 0.034 | 4.01× faster | 1,258 |
| art-template | 17,209 | 0.058 | 2.36× faster | 1,259 |
| Mustache | 16,804 | 0.060 | 2.30× faster | 1,278 |
| Nunjucks | 9,276 | 0.108 | 1.27× faster | 1,258 |
| Teddy | 7,306 | 0.137 | same | 1,258 |
| LiquidJS | 6,975 | 0.143 | 1.05× slower | 1,258 |
| Handlebars | 5,304 | 0.189 | 1.38× slower | 1,258 |
| Dust.js | 4,108 | 0.243 | 1.78× slower | 1,258 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 163,160 | 6.1e-3 | 40.33× faster | 492 |
| EJS | 61,970 | 0.016 | 15.32× faster | 492 |
| Eta | 48,463 | 0.021 | 11.98× faster | 478 |
| Lodash template | 48,243 | 0.021 | 11.92× faster | 492 |
| Squirrelly | 31,214 | 0.032 | 7.71× faster | 478 |
| art-template | 24,838 | 0.040 | 6.14× faster | 492 |
| Mustache | 16,357 | 0.061 | 4.04× faster | 454 |
| LiquidJS | 10,905 | 0.092 | 2.70× faster | 492 |
| Nunjucks | 10,030 | 0.100 | 2.48× faster | 492 |
| Handlebars | 5,171 | 0.193 | 1.28× faster | 453 |
| Dust.js | 4,250 | 0.235 | 1.05× faster | 516 |
| Teddy | 4,046 | 0.247 | same | 516 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 86,287 | 0.012 | 15.02× faster | 11,627 |
| Eta | 47,868 | 0.021 | 8.33× faster | 11,425 |
| art-template | 32,894 | 0.030 | 5.73× faster | 11,627 |
| Squirrelly | 30,651 | 0.033 | 5.34× faster | 11,425 |
| Lodash template | 26,452 | 0.038 | 4.60× faster | 11,627 |
| EJS | 19,138 | 0.052 | 3.33× faster | 11,627 |
| Mustache | 15,923 | 0.063 | 2.77× faster | 10,121 |
| Nunjucks | 9,618 | 0.104 | 1.67× faster | 11,627 |
| Handlebars | 8,235 | 0.121 | 1.43× faster | 10,121 |
| Teddy | 5,744 | 0.174 | same | 11,795 |
| Dust.js | 5,080 | 0.197 | 1.13× slower | 11,627 |
| LiquidJS | 1,233 | 0.811 | 4.66× slower | 11,627 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| Eta | 8,337 | 0.120 | 4.45× faster | 237,757 |
| art-template | 7,522 | 0.133 | 4.01× faster | 238,758 |
| Squirrelly | 6,376 | 0.157 | 3.40× faster | 237,757 |
| doT | 4,562 | 0.219 | 2.43× faster | 238,758 |
| Handlebars | 2,718 | 0.368 | 1.45× faster | 233,753 |
| Lodash template | 2,269 | 0.441 | 1.21× faster | 238,758 |
| Dust.js | 2,066 | 0.484 | 1.10× faster | 238,758 |
| Mustache | 2,012 | 0.497 | 1.07× faster | 233,753 |
| Nunjucks | 1,902 | 0.526 | 1.01× faster | 238,758 |
| Teddy | 1,874 | 0.533 | same | 238,758 |
| EJS | 950 | 1.05 | 1.97× slower | 238,758 |
| LiquidJS | 54.1 | 18.49 | 34.66× slower | 238,758 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 54,903 | 0.018 | 16.70× faster | 10,931 |
| Eta | 42,135 | 0.024 | 12.82× faster | 10,672 |
| Squirrelly | 33,055 | 0.030 | 10.06× faster | 10,672 |
| Lodash template | 21,091 | 0.047 | 6.42× faster | 10,883 |
| Mustache | 10,595 | 0.094 | 3.22× faster | 11,708 |
| EJS | 8,553 | 0.117 | 2.60× faster | 10,883 |
| art-template | 6,934 | 0.144 | 2.11× faster | 10,883 |
| Dust.js | 6,754 | 0.148 | 2.06× faster | 10,883 |
| Nunjucks | 4,862 | 0.206 | 1.48× faster | 10,883 |
| Handlebars | 3,540 | 0.283 | 1.08× faster | 11,648 |
| Teddy | 3,287 | 0.304 | same | 10,958 |
| LiquidJS | 768 | 1.30 | 4.28× slower | 10,883 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 33,296 | 0.030 | 32.66× faster | 17,364 |
| Eta | 29,320 | 0.034 | 28.76× faster | 17,067 |
| Squirrelly | 21,109 | 0.047 | 20.71× faster | 17,067 |
| Lodash template | 15,354 | 0.065 | 15.06× faster | 17,308 |
| EJS | 6,189 | 0.162 | 6.07× faster | 17,308 |
| Mustache | 5,760 | 0.174 | 5.65× faster | 18,837 |
| art-template | 4,861 | 0.206 | 4.77× faster | 17,308 |
| Dust.js | 3,263 | 0.306 | 3.20× faster | 17,328 |
| Nunjucks | 2,964 | 0.337 | 2.91× faster | 17,308 |
| Handlebars | 1,740 | 0.575 | 1.71× faster | 18,765 |
| Teddy | 1,019 | 0.981 | same | 17,397 |
| LiquidJS | 556 | 1.80 | 1.83× slower | 17,308 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

Engines with nothing a browser can run:

- **Pug**: ships no build that compiles a template in a browser: pug compiles ahead of time, so it is measured that way
- **Marko**: ships no build that compiles a template in a browser: marko compiles ahead of time
- **PHP (node-php-runner)**: not a javascript engine, so there is nothing to run in a browser

## Notes on individual engines

- **Pug**: partials are mixins; pug include is inlined at compile time
- **Mustache**: logic-less: else branches are written as inverted sections
- **Dust.js**: renders through a callback, called before it returns
- **Marko**: ahead-of-time compiler; a .marko file becomes a js module
- **LiquidJS**: output is unescaped by default; escaping is explicit
- **doT**: partials are compile-time definitions, inlined before the render function exists
- **Lodash template**: no include mechanism; partials are passed in as compiled functions
- **PHP (node-php-runner)**: not a javascript engine: the template is PHP, and every render crosses into another process, so a fixed round trip and writing the part of the model the page reads as JSON cost more than running the template does

