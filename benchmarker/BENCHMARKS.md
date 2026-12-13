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
| Pug | 6 | 1.25× slower |
| Eta | 6 | 1.30× slower |
| Squirrelly | 6 | 1.36× slower |
| Marko | 6 | 1.65× slower |
| doT | 6 | 2.65× slower |
| art-template | 6 | 2.95× slower |
| Dust.js | 6 | 5.77× slower |
| Handlebars | 6 | 6.22× slower |
| Lodash template | 6 | 7.43× slower |
| Mustache | 6 | 9.12× slower |
| Nunjucks | 6 | 9.44× slower |
| EJS | 6 | 17.56× slower |
| LiquidJS | 6 | 30.16× slower |
| PHP (node-php-runner) | 6 | 3144.05× slower |

### In Node, cold

Geometric mean of the per scenario ratios to Teddy.

| Engine | Scenarios | vs Teddy |
| --- | --: | --- |
| doT | 6 | 14.30× faster |
| Eta | 6 | 12.38× faster |
| Squirrelly | 6 | 9.63× faster |
| art-template | 6 | 3.95× faster |
| Mustache | 6 | 3.79× faster |
| EJS | 6 | 3.77× faster |
| Lodash template | 6 | 3.52× faster |
| LiquidJS | 6 | 1.55× faster |
| Handlebars | 6 | 1.53× faster |
| Nunjucks | 6 | 1.49× faster |
| Dust.js | 6 | 1.39× faster |
| Teddy | 6 | same |
| Marko | 6 | 1.79× slower |
| Pug | 6 | 2.74× slower |
| PHP (node-php-runner) | 6 | 17.19× slower |

### In a browser, cached

Ratios to **Teddy (emitted js)**. Teddy is listed twice because it is the only engine here that renders two different ways: from emitted JavaScript, or by walking a node tree with no build step. [The detail below](#in-a-browser-cached-chromium) says more about both.

| Engine | Scenarios | vs Teddy |
| --- | --: | --- |
| Teddy (emitted js) | 6 | same |
| Pug | 6 | 1.23× slower |
| Eta | 6 | 1.30× slower |
| Squirrelly | 6 | 1.41× slower |
| Marko | 6 | 1.66× slower |
| doT | 6 | 1.93× slower |
| art-template | 6 | 2.46× slower |
| Dust.js | 6 | 4.23× slower |
| Handlebars | 6 | 5.41× slower |
| Mustache | 6 | 6.24× slower |
| Lodash template | 6 | 6.31× slower |
| Teddy (tree walk) | 6 | 6.70× slower |
| Nunjucks | 6 | 7.13× slower |
| EJS | 6 | 13.36× slower |
| LiquidJS | 6 | 60.69× slower |
| PHP (node-php-runner) | 0 | cannot run client-side |

### In a browser, cold

Geometric mean of the per scenario ratios to Teddy.

| Engine | Scenarios | vs Teddy |
| --- | --: | --- |
| doT | 6 | 15.51× faster |
| Eta | 6 | 10.17× faster |
| Squirrelly | 6 | 7.10× faster |
| Lodash template | 6 | 5.55× faster |
| art-template | 6 | 3.81× faster |
| EJS | 6 | 3.65× faster |
| Mustache | 6 | 2.96× faster |
| Nunjucks | 6 | 1.71× faster |
| Dust.js | 6 | 1.28× faster |
| Handlebars | 6 | 1.26× faster |
| Teddy | 6 | same |
| LiquidJS | 6 | 1.24× slower |
| Pug | 0 | compiles ahead of time |
| Marko | 0 | compiles ahead of time |
| PHP (node-php-runner) | 0 | cannot run client-side |

## cached (render only, template already compiled)

### Variables

28 interpolations, one of them escaped html and one of them raw html. Measures the cost of looking a value up in the model and writing it out.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| art-template | 4.13.4 | 1,491,569 | 6.9e-4 | 0.4 | 1.62× faster | 1,259 |
| Teddy | 2.3.7 | 918,238 | 1.1e-3 | 0.2 | same | 1,258 |
| Eta | 4.6.1 | 785,978 | 1.3e-3 | 0.1 | 1.17× slower | 1,258 |
| Marko | 6.5.6 | 772,418 | 1.3e-3 | 0.5 | 1.19× slower | 1,140 |
| Pug | 3.0.4 | 738,133 | 1.4e-3 | 0.2 | 1.24× slower | 1,158 |
| Squirrelly | 10.0.0 | 694,545 | 1.5e-3 | 0.1 | 1.32× slower | 1,258 |
| doT | 1.1.3 | 483,206 | 2.1e-3 | 0.1 | 1.90× slower | 1,275 |
| Handlebars | 4.7.10 | 418,647 | 2.4e-3 | 0.2 | 2.19× slower | 1,258 |
| Nunjucks | 3.2.4 | 354,990 | 2.8e-3 | 0.1 | 2.59× slower | 1,258 |
| Dust.js | 3.0.1 | 295,240 | 3.4e-3 | 0.1 | 3.11× slower | 1,258 |
| Lodash template | 4.18.1 | 268,505 | 3.8e-3 | 0.1 | 3.42× slower | 1,258 |
| Mustache | 4.2.0 | 175,347 | 5.8e-3 | 0.1 | 5.24× slower | 1,278 |
| EJS | 7.0.2 | 151,364 | 6.7e-3 | 0.2 | 6.07× slower | 1,258 |
| LiquidJS | 10.31.0 | 111,238 | 9.1e-3 | 0.1 | 8.25× slower | 1,258 |
| PHP (node-php-runner) | 2.0.1 | 126 | 7.95 | 1.0 | 7282.22× slower | 1,258 |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Squirrelly | 10.0.0 | 12,550,639 | 8.4e-5 | 1.4 | 1.62× faster | 478 |
| art-template | 4.13.4 | 12,059,503 | 8.7e-5 | 1.6 | 1.56× faster | 492 |
| Eta | 4.6.1 | 11,456,261 | 9.4e-5 | 0.3 | 1.48× faster | 478 |
| Pug | 3.0.4 | 11,073,309 | 9.7e-5 | 1.7 | 1.43× faster | 410 |
| Teddy | 2.3.7 | 7,740,477 | 1.3e-4 | 1.3 | same | 516 |
| doT | 1.1.3 | 5,805,675 | 1.7e-4 | 0.1 | 1.33× slower | 492 |
| Marko | 6.5.6 | 3,228,553 | 3.2e-4 | 0.2 | 2.40× slower | 392 |
| Nunjucks | 3.2.4 | 1,406,704 | 7.3e-4 | 1.2 | 5.50× slower | 492 |
| Dust.js | 3.0.1 | 1,134,219 | 9.0e-4 | 0.7 | 6.82× slower | 516 |
| Mustache | 4.2.0 | 641,171 | 1.6e-3 | 0.1 | 12.07× slower | 454 |
| Lodash template | 4.18.1 | 635,570 | 1.6e-3 | 0.1 | 12.18× slower | 492 |
| Handlebars | 4.7.10 | 590,699 | 1.7e-3 | 0.2 | 13.10× slower | 453 |
| EJS | 7.0.2 | 448,720 | 2.2e-3 | 0.1 | 17.25× slower | 492 |
| LiquidJS | 10.31.0 | 201,844 | 5.0e-3 | 0.1 | 38.35× slower | 492 |
| PHP (node-php-runner) | 2.0.1 | 130 | 7.75 | 1.4 | 59689.69× slower | 478 |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 2.3.7 | 354,525 | 2.9e-3 | 0.2 | same | 11,795 |
| art-template | 4.13.4 | 286,582 | 3.5e-3 | 0.2 | 1.24× slower | 11,627 |
| Eta | 4.6.1 | 275,117 | 3.7e-3 | 0.2 | 1.29× slower | 11,425 |
| Pug | 3.0.4 | 252,165 | 4.0e-3 | 0.2 | 1.41× slower | 7,782 |
| Squirrelly | 10.0.0 | 214,524 | 4.7e-3 | 0.2 | 1.65× slower | 11,425 |
| Marko | 6.5.6 | 196,125 | 5.2e-3 | 0.1 | 1.81× slower | 7,474 |
| doT | 1.1.3 | 102,067 | 9.9e-3 | 0.1 | 3.47× slower | 11,627 |
| Handlebars | 4.7.10 | 57,043 | 0.018 | 0.2 | 6.22× slower | 10,121 |
| Dust.js | 3.0.1 | 51,292 | 0.020 | 0.1 | 6.91× slower | 11,627 |
| Mustache | 4.2.0 | 44,721 | 0.022 | 0.1 | 7.93× slower | 10,121 |
| Lodash template | 4.18.1 | 44,372 | 0.023 | 0.2 | 7.99× slower | 11,627 |
| Nunjucks | 3.2.4 | 20,997 | 0.048 | 0.2 | 16.88× slower | 11,627 |
| EJS | 7.0.2 | 20,742 | 0.048 | 0.1 | 17.09× slower | 11,627 |
| LiquidJS | 10.31.0 | 8,488 | 0.118 | 0.2 | 41.77× slower | 11,627 |
| PHP (node-php-runner) | 2.0.1 | 121 | 8.26 | 1.2 | 2917.97× slower | 11,425 |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 2.3.7 | 12,217 | 0.084 | 0.5 | same | 238,758 |
| Eta | 4.6.1 | 9,396 | 0.107 | 0.2 | 1.30× slower | 237,757 |
| art-template | 4.13.4 | 8,935 | 0.114 | 0.4 | 1.37× slower | 238,758 |
| Marko | 6.5.6 | 8,226 | 0.123 | 0.3 | 1.49× slower | 156,732 |
| Pug | 3.0.4 | 8,008 | 0.127 | 0.5 | 1.53× slower | 156,734 |
| Squirrelly | 10.0.0 | 7,909 | 0.127 | 0.3 | 1.54× slower | 237,757 |
| Handlebars | 4.7.10 | 3,376 | 0.300 | 0.5 | 3.62× slower | 233,753 |
| doT | 1.1.3 | 3,329 | 0.302 | 0.4 | 3.67× slower | 238,758 |
| Lodash template | 4.18.1 | 2,108 | 0.476 | 0.2 | 5.80× slower | 238,758 |
| Dust.js | 3.0.1 | 1,941 | 0.516 | 0.2 | 6.29× slower | 238,758 |
| Mustache | 4.2.0 | 1,704 | 0.590 | 0.4 | 7.17× slower | 233,753 |
| Nunjucks | 3.2.4 | 1,390 | 0.720 | 0.2 | 8.79× slower | 238,758 |
| EJS | 7.0.2 | 819 | 1.22 | 0.3 | 14.92× slower | 238,758 |
| LiquidJS | 10.31.0 | 405 | 2.48 | 0.5 | 30.19× slower | 238,758 |
| PHP (node-php-runner) | 2.0.1 | 55.5 | 18.11 | 2.1 | 220.06× slower | 237,757 |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 2.3.7 | 267,400 | 3.8e-3 | 0.2 | same | 10,958 |
| Pug | 3.0.4 | 184,564 | 5.5e-3 | 0.2 | 1.45× slower | 8,611 |
| Marko | 6.5.6 | 164,943 | 6.1e-3 | 0.2 | 1.62× slower | 8,247 |
| Squirrelly | 10.0.0 | 150,143 | 6.7e-3 | 0.2 | 1.78× slower | 10,672 |
| Eta | 4.6.1 | 130,078 | 7.8e-3 | 0.2 | 2.06× slower | 10,672 |
| doT | 1.1.3 | 80,632 | 0.012 | 0.1 | 3.32× slower | 10,931 |
| Dust.js | 3.0.1 | 41,647 | 0.024 | 0.2 | 6.42× slower | 10,883 |
| Lodash template | 4.18.1 | 26,834 | 0.037 | 0.1 | 9.96× slower | 10,883 |
| Handlebars | 4.7.10 | 25,434 | 0.040 | 0.1 | 10.51× slower | 11,648 |
| Mustache | 4.2.0 | 19,250 | 0.052 | 0.1 | 13.89× slower | 11,708 |
| Nunjucks | 3.2.4 | 12,358 | 0.093 | 2.8 | 21.64× slower | 10,883 |
| EJS | 7.0.2 | 7,211 | 0.139 | 0.2 | 37.08× slower | 10,883 |
| art-template | 4.13.4 | 7,020 | 0.148 | 1.3 | 38.09× slower | 10,883 |
| LiquidJS | 10.31.0 | 5,882 | 0.172 | 0.4 | 45.46× slower | 10,883 |
| PHP (node-php-runner) | 2.0.1 | 119 | 8.39 | 0.8 | 2239.31× slower | 10,672 |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 2.3.7 | 180,319 | 5.6e-3 | 0.2 | same | 17,397 |
| Pug | 3.0.4 | 125,711 | 8.1e-3 | 0.2 | 1.43× slower | 11,824 |
| Marko | 6.5.6 | 111,904 | 9.0e-3 | 0.1 | 1.61× slower | 11,438 |
| Squirrelly | 10.0.0 | 107,874 | 9.4e-3 | 0.2 | 1.67× slower | 17,067 |
| Eta | 4.6.1 | 101,733 | 0.010 | 0.2 | 1.77× slower | 17,067 |
| doT | 1.1.3 | 55,367 | 0.018 | 0.1 | 3.26× slower | 17,364 |
| Dust.js | 3.0.1 | 28,853 | 0.035 | 0.2 | 6.25× slower | 17,328 |
| Handlebars | 4.7.10 | 21,222 | 0.048 | 0.2 | 8.50× slower | 18,765 |
| Lodash template | 4.18.1 | 20,633 | 0.049 | 0.1 | 8.74× slower | 17,308 |
| Mustache | 4.2.0 | 15,664 | 0.064 | 0.1 | 11.51× slower | 18,837 |
| Nunjucks | 3.2.4 | 11,634 | 0.100 | 3.1 | 15.50× slower | 17,308 |
| art-template | 4.13.4 | 6,993 | 0.148 | 1.2 | 25.79× slower | 17,308 |
| EJS | 7.0.2 | 6,079 | 0.165 | 0.1 | 29.66× slower | 17,308 |
| LiquidJS | 10.31.0 | 4,351 | 0.232 | 0.4 | 41.45× slower | 17,308 |
| PHP (node-php-runner) | 2.0.1 | 117 | 8.61 | 1.4 | 1545.36× slower | 17,067 |

## cold (compile and render together, engine cache off)

### Variables

28 interpolations, one of them escaped html and one of them raw html. Measures the cost of looking a value up in the model and writing it out.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 43,294 | 0.023 | 0.2 | 12.16× faster | 1,275 |
| EJS | 7.0.2 | 29,424 | 0.034 | 0.2 | 8.27× faster | 1,258 |
| Eta | 4.6.1 | 23,298 | 0.043 | 0.2 | 6.54× faster | 1,258 |
| Squirrelly | 10.0.0 | 18,484 | 0.055 | 0.2 | 5.19× faster | 1,258 |
| art-template | 4.13.4 | 14,489 | 0.070 | 0.5 | 4.07× faster | 1,259 |
| Mustache | 4.2.0 | 10,895 | 0.092 | 0.2 | 3.06× faster | 1,278 |
| LiquidJS | 10.31.0 | 10,482 | 0.099 | 1.0 | 2.94× faster | 1,258 |
| Lodash template | 4.18.1 | 10,039 | 0.104 | 1.4 | 2.82× faster | 1,258 |
| Nunjucks | 3.2.4 | 8,048 | 0.125 | 0.3 | 2.26× faster | 1,258 |
| Teddy | 2.3.7 | 3,560 | 0.288 | 0.8 | same | 1,258 |
| Handlebars | 4.7.10 | 2,970 | 0.340 | 0.4 | 1.20× slower | 1,258 |
| Dust.js | 3.0.1 | 2,265 | 0.443 | 0.3 | 1.57× slower | 1,258 |
| Marko | 6.5.6 | 1,151 | 0.924 | 2.4 | 3.09× slower | 1,140 |
| Pug | 3.0.4 | 498 | 2.02 | 0.5 | 7.15× slower | 1,158 |
| PHP (node-php-runner) | 2.0.1 | 107 | 9.35 | 1.3 | 33.16× slower | 1,258 |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 52,502 | 0.019 | 0.1 | 44.41× faster | 492 |
| EJS | 7.0.2 | 41,468 | 0.024 | 0.2 | 35.08× faster | 492 |
| Eta | 4.6.1 | 26,239 | 0.039 | 0.2 | 22.19× faster | 478 |
| art-template | 4.13.4 | 20,056 | 0.051 | 0.5 | 16.96× faster | 492 |
| Squirrelly | 10.0.0 | 19,364 | 0.052 | 0.2 | 16.38× faster | 478 |
| LiquidJS | 10.31.0 | 16,479 | 0.064 | 1.3 | 13.94× faster | 492 |
| Lodash template | 4.18.1 | 11,042 | 0.095 | 1.5 | 9.34× faster | 492 |
| Mustache | 4.2.0 | 9,888 | 0.102 | 0.2 | 8.36× faster | 454 |
| Nunjucks | 3.2.4 | 7,047 | 0.143 | 0.2 | 5.96× faster | 492 |
| Handlebars | 4.7.10 | 2,941 | 0.345 | 0.5 | 2.49× faster | 453 |
| Dust.js | 3.0.1 | 2,280 | 0.440 | 0.3 | 1.93× faster | 516 |
| Teddy | 2.3.7 | 1,182 | 0.859 | 0.9 | same | 516 |
| Marko | 6.5.6 | 1,032 | 1.01 | 2.0 | 1.15× slower | 392 |
| Pug | 3.0.4 | 892 | 1.12 | 0.3 | 1.32× slower | 410 |
| PHP (node-php-runner) | 2.0.1 | 109 | 9.22 | 1.0 | 10.87× slower | 478 |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 36,829 | 0.027 | 0.1 | 13.60× faster | 11,627 |
| Eta | 4.6.1 | 26,715 | 0.038 | 0.2 | 9.87× faster | 11,425 |
| art-template | 4.13.4 | 25,755 | 0.040 | 0.6 | 9.51× faster | 11,627 |
| Squirrelly | 10.0.0 | 19,553 | 0.052 | 0.2 | 7.22× faster | 11,425 |
| EJS | 7.0.2 | 15,097 | 0.066 | 0.1 | 5.58× faster | 11,627 |
| Mustache | 4.2.0 | 10,719 | 0.094 | 0.2 | 3.96× faster | 10,121 |
| Lodash template | 4.18.1 | 8,266 | 0.124 | 1.2 | 3.05× faster | 11,627 |
| Nunjucks | 3.2.4 | 7,049 | 0.142 | 0.2 | 2.60× faster | 11,627 |
| LiquidJS | 10.31.0 | 5,968 | 0.171 | 0.6 | 2.20× faster | 11,627 |
| Handlebars | 4.7.10 | 4,762 | 0.214 | 0.6 | 1.76× faster | 10,121 |
| Dust.js | 3.0.1 | 2,917 | 0.346 | 0.4 | 1.08× faster | 11,627 |
| Teddy | 2.3.7 | 2,708 | 0.377 | 0.9 | same | 11,795 |
| Marko | 6.5.6 | 1,778 | 0.583 | 1.5 | 1.52× slower | 7,474 |
| Pug | 3.0.4 | 866 | 1.16 | 0.4 | 3.13× slower | 7,782 |
| PHP (node-php-runner) | 2.0.1 | 105 | 9.55 | 1.2 | 25.78× slower | 11,425 |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Eta | 4.6.1 | 7,208 | 0.141 | 0.4 | 2.49× faster | 237,757 |
| art-template | 4.13.4 | 7,045 | 0.145 | 0.5 | 2.43× faster | 238,758 |
| Squirrelly | 10.0.0 | 5,794 | 0.176 | 0.5 | 2.00× faster | 237,757 |
| doT | 1.1.3 | 3,044 | 0.331 | 0.4 | 1.05× faster | 238,758 |
| Teddy | 2.3.7 | 2,893 | 0.353 | 0.8 | same | 238,758 |
| Handlebars | 4.7.10 | 2,133 | 0.474 | 0.5 | 1.36× slower | 233,753 |
| Marko | 6.5.6 | 1,446 | 0.714 | 1.4 | 2.00× slower | 156,732 |
| Mustache | 4.2.0 | 1,431 | 0.702 | 0.4 | 2.02× slower | 233,753 |
| Lodash template | 4.18.1 | 1,388 | 1.06 | 12.5 | 2.08× slower | 238,758 |
| Nunjucks | 3.2.4 | 1,239 | 0.809 | 0.3 | 2.34× slower | 238,758 |
| Dust.js | 3.0.1 | 1,198 | 0.836 | 0.2 | 2.42× slower | 238,758 |
| Pug | 3.0.4 | 903 | 1.11 | 0.6 | 3.20× slower | 156,734 |
| EJS | 7.0.2 | 802 | 1.25 | 0.2 | 3.61× slower | 238,758 |
| LiquidJS | 10.31.0 | 393 | 2.55 | 0.6 | 7.37× slower | 238,758 |
| PHP (node-php-runner) | 2.0.1 | 51.6 | 19.52 | 2.5 | 56.11× slower | 237,757 |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 27,781 | 0.036 | 0.2 | 23.65× faster | 10,931 |
| Eta | 4.6.1 | 25,770 | 0.039 | 0.3 | 21.94× faster | 10,672 |
| Squirrelly | 10.0.0 | 20,967 | 0.048 | 0.2 | 17.85× faster | 10,672 |
| Mustache | 4.2.0 | 6,413 | 0.157 | 0.3 | 5.46× faster | 11,708 |
| Lodash template | 4.18.1 | 5,581 | 0.184 | 1.1 | 4.75× faster | 10,883 |
| Dust.js | 3.0.1 | 3,470 | 0.290 | 0.4 | 2.95× faster | 10,883 |
| Handlebars | 4.7.10 | 1,990 | 0.508 | 0.5 | 1.69× faster | 11,648 |
| EJS | 7.0.2 | 1,858 | 0.541 | 0.4 | 1.58× faster | 10,883 |
| Teddy | 2.3.7 | 1,175 | 0.870 | 1.1 | same | 10,958 |
| art-template | 4.13.4 | 1,121 | 0.906 | 0.9 | 1.05× slower | 10,883 |
| LiquidJS | 10.31.0 | 778 | 1.29 | 0.3 | 1.51× slower | 10,883 |
| Nunjucks | 3.2.4 | 552 | 1.82 | 0.6 | 2.13× slower | 10,883 |
| Marko | 6.5.6 | 469 | 2.21 | 2.2 | 2.50× slower | 8,247 |
| Pug | 3.0.4 | 446 | 2.25 | 0.7 | 2.63× slower | 8,611 |
| PHP (node-php-runner) | 2.0.1 | 100 | 9.99 | 1.1 | 11.70× slower | 10,672 |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 19,288 | 0.052 | 0.2 | 46.84× faster | 17,364 |
| Eta | 4.6.1 | 18,896 | 0.053 | 0.2 | 45.89× faster | 17,067 |
| Squirrelly | 10.0.0 | 14,936 | 0.067 | 0.1 | 36.27× faster | 17,067 |
| Mustache | 4.2.0 | 4,475 | 0.225 | 0.3 | 10.87× faster | 18,837 |
| Lodash template | 4.18.1 | 4,284 | 0.237 | 0.7 | 10.40× faster | 17,308 |
| Dust.js | 3.0.1 | 1,809 | 0.555 | 0.4 | 4.39× faster | 17,328 |
| EJS | 7.0.2 | 1,678 | 0.599 | 0.4 | 4.08× faster | 17,308 |
| Handlebars | 4.7.10 | 1,173 | 0.858 | 0.5 | 2.85× faster | 18,765 |
| art-template | 4.13.4 | 1,027 | 0.987 | 1.0 | 2.49× faster | 17,308 |
| LiquidJS | 10.31.0 | 709 | 1.41 | 0.3 | 1.72× faster | 17,308 |
| Nunjucks | 3.2.4 | 632 | 1.59 | 0.8 | 1.53× faster | 17,308 |
| Teddy | 2.3.7 | 412 | 2.45 | 1.0 | same | 17,397 |
| Marko | 6.5.6 | 340 | 3.03 | 2.3 | 1.21× slower | 11,438 |
| Pug | 3.0.4 | 241 | 4.16 | 0.5 | 1.71× slower | 11,824 |
| PHP (node-php-runner) | 2.0.1 | 97.4 | 10.32 | 1.5 | 4.23× slower | 17,067 |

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
| art-template | in page | 1,358,408 | 7.4e-4 | 1.32× faster | 1,259 |
| Pug | ahead of time | 1,057,446 | 9.5e-4 | 1.03× faster | 1,158 |
| Teddy (emitted js) | ahead of time | 1,026,407 | 9.7e-4 | same | 1,258 |
| Eta | in page | 892,700 | 1.1e-3 | 1.15× slower | 1,258 |
| Squirrelly | in page | 865,058 | 1.2e-3 | 1.19× slower | 1,258 |
| Marko | ahead of time | 832,572 | 1.2e-3 | 1.23× slower | 1,140 |
| doT | in page | 649,219 | 1.5e-3 | 1.58× slower | 1,275 |
| Handlebars | in page | 500,420 | 2.0e-3 | 2.05× slower | 1,258 |
| Teddy (tree walk) | in page | 462,455 | 2.2e-3 | 2.22× slower | 1,258 |
| Nunjucks | in page | 428,527 | 2.3e-3 | 2.40× slower | 1,258 |
| Dust.js | in page | 389,442 | 2.6e-3 | 2.64× slower | 1,258 |
| Lodash template | in page | 355,724 | 2.8e-3 | 2.89× slower | 1,258 |
| Mustache | in page | 306,883 | 3.3e-3 | 3.34× slower | 1,278 |
| EJS | in page | 182,429 | 5.5e-3 | 5.63× slower | 1,258 |
| LiquidJS | in page | 71,227 | 0.014 | 14.41× slower | 1,258 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Squirrelly | in page | 7,121,334 | 1.4e-4 | 1.31× faster | 478 |
| art-template | in page | 6,858,481 | 1.5e-4 | 1.26× faster | 492 |
| Pug | ahead of time | 6,825,990 | 1.5e-4 | 1.25× faster | 410 |
| Eta | in page | 6,740,098 | 1.5e-4 | 1.24× faster | 478 |
| doT | in page | 5,768,266 | 1.7e-4 | 1.06× faster | 492 |
| Teddy (emitted js) | ahead of time | 5,439,050 | 1.8e-4 | same | 516 |
| Marko | ahead of time | 2,734,278 | 3.7e-4 | 1.99× slower | 392 |
| Nunjucks | in page | 1,480,533 | 6.8e-4 | 3.67× slower | 492 |
| Dust.js | in page | 1,230,306 | 8.1e-4 | 4.42× slower | 516 |
| Teddy (tree walk) | in page | 878,489 | 1.1e-3 | 6.19× slower | 516 |
| Mustache | in page | 789,535 | 1.3e-3 | 6.89× slower | 454 |
| Lodash template | in page | 717,691 | 1.4e-3 | 7.58× slower | 492 |
| Handlebars | in page | 653,446 | 1.5e-3 | 8.32× slower | 453 |
| EJS | in page | 521,875 | 1.9e-3 | 10.42× slower | 492 |
| LiquidJS | in page | 129,194 | 7.7e-3 | 42.10× slower | 492 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 392,665 | 2.5e-3 | same | 11,795 |
| art-template | in page | 336,327 | 3.0e-3 | 1.17× slower | 11,627 |
| Eta | in page | 317,456 | 3.2e-3 | 1.24× slower | 11,425 |
| Pug | ahead of time | 268,079 | 3.7e-3 | 1.46× slower | 7,782 |
| Squirrelly | in page | 217,974 | 4.6e-3 | 1.80× slower | 11,425 |
| Marko | ahead of time | 201,554 | 5.0e-3 | 1.95× slower | 7,474 |
| doT | in page | 156,866 | 6.4e-3 | 2.50× slower | 11,627 |
| Dust.js | in page | 77,051 | 0.013 | 5.10× slower | 11,627 |
| Mustache | in page | 63,525 | 0.016 | 6.18× slower | 10,121 |
| Handlebars | in page | 61,419 | 0.016 | 6.39× slower | 10,121 |
| Lodash template | in page | 50,898 | 0.020 | 7.71× slower | 11,627 |
| Nunjucks | in page | 31,414 | 0.032 | 12.50× slower | 11,627 |
| Teddy (tree walk) | in page | 28,428 | 0.035 | 13.81× slower | 11,795 |
| EJS | in page | 25,132 | 0.040 | 15.62× slower | 11,627 |
| LiquidJS | in page | 5,678 | 0.176 | 69.16× slower | 11,627 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 12,302 | 0.081 | same | 238,758 |
| Eta | in page | 9,824 | 0.102 | 1.25× slower | 237,757 |
| art-template | in page | 9,156 | 0.109 | 1.34× slower | 238,758 |
| Pug | ahead of time | 8,346 | 0.120 | 1.47× slower | 156,734 |
| Marko | ahead of time | 7,963 | 0.126 | 1.54× slower | 156,732 |
| Squirrelly | in page | 7,881 | 0.127 | 1.56× slower | 237,757 |
| doT | in page | 4,956 | 0.202 | 2.48× slower | 238,758 |
| Handlebars | in page | 3,725 | 0.268 | 3.30× slower | 233,753 |
| Dust.js | in page | 2,555 | 0.391 | 4.82× slower | 238,758 |
| Teddy (tree walk) | in page | 2,445 | 0.409 | 5.03× slower | 238,758 |
| Lodash template | in page | 2,392 | 0.418 | 5.14× slower | 238,758 |
| Mustache | in page | 2,323 | 0.430 | 5.30× slower | 233,753 |
| Nunjucks | in page | 2,169 | 0.461 | 5.67× slower | 238,758 |
| EJS | in page | 997 | 1.00 | 12.34× slower | 238,758 |
| LiquidJS | in page | 277 | 3.61 | 44.38× slower | 238,758 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 291,875 | 3.4e-3 | same | 10,958 |
| Pug | ahead of time | 192,756 | 5.2e-3 | 1.51× slower | 8,611 |
| Marko | ahead of time | 166,760 | 6.0e-3 | 1.75× slower | 8,247 |
| Squirrelly | in page | 156,459 | 6.4e-3 | 1.87× slower | 10,672 |
| Eta | in page | 142,391 | 7.0e-3 | 2.05× slower | 10,672 |
| doT | in page | 120,998 | 8.3e-3 | 2.41× slower | 10,931 |
| Dust.js | in page | 63,696 | 0.016 | 4.58× slower | 10,883 |
| Lodash template | in page | 31,371 | 0.032 | 9.30× slower | 10,883 |
| Mustache | in page | 30,874 | 0.032 | 9.45× slower | 11,708 |
| Handlebars | in page | 30,810 | 0.032 | 9.47× slower | 11,648 |
| Teddy (tree walk) | in page | 26,756 | 0.037 | 10.91× slower | 10,958 |
| Nunjucks | in page | 17,641 | 0.057 | 16.55× slower | 10,883 |
| art-template | in page | 15,459 | 0.065 | 18.88× slower | 10,883 |
| EJS | in page | 11,628 | 0.086 | 25.10× slower | 10,883 |
| LiquidJS | in page | 1,545 | 0.647 | 188.95× slower | 10,883 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 189,128 | 5.3e-3 | same | 17,397 |
| Pug | ahead of time | 136,325 | 7.3e-3 | 1.39× slower | 11,824 |
| Marko | ahead of time | 116,975 | 8.5e-3 | 1.62× slower | 11,438 |
| Eta | in page | 114,667 | 8.7e-3 | 1.65× slower | 17,067 |
| Squirrelly | in page | 114,486 | 8.7e-3 | 1.65× slower | 17,067 |
| doT | in page | 80,573 | 0.012 | 2.35× slower | 17,364 |
| Dust.js | in page | 43,147 | 0.023 | 4.38× slower | 17,328 |
| Handlebars | in page | 25,827 | 0.039 | 7.32× slower | 18,765 |
| Lodash template | in page | 24,112 | 0.041 | 7.84× slower | 17,308 |
| Mustache | in page | 22,943 | 0.044 | 8.24× slower | 18,837 |
| Teddy (tree walk) | in page | 21,819 | 0.046 | 8.67× slower | 17,397 |
| art-template | in page | 15,152 | 0.066 | 12.48× slower | 17,308 |
| Nunjucks | in page | 14,828 | 0.067 | 12.75× slower | 17,308 |
| EJS | in page | 9,456 | 0.106 | 20.00× slower | 17,308 |
| LiquidJS | in page | 1,331 | 0.751 | 142.06× slower | 17,308 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

Engines with nothing a browser can run:

- **PHP (node-php-runner)**: not a javascript engine, so there is nothing a browser can run either way

## In a browser, cold (chromium)

The same scenarios in a browser, timing the compile and one render together, with whatever the engine kept from last time dropped first. This is the browser's answer to the cold mode above: what the first render of a template costs. Only engines that can compile in a browser at all appear, which is what leaves Pug and Marko out of it.

### Variables

28 interpolations, one of them escaped html and one of them raw html. Measures the cost of looking a value up in the model and writing it out.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 114,677 | 8.7e-3 | 15.88× faster | 1,275 |
| EJS | 43,165 | 0.023 | 5.98× faster | 1,258 |
| Eta | 40,560 | 0.025 | 5.62× faster | 1,258 |
| Lodash template | 33,519 | 0.030 | 4.64× faster | 1,258 |
| Squirrelly | 29,426 | 0.034 | 4.07× faster | 1,258 |
| Mustache | 17,536 | 0.057 | 2.43× faster | 1,278 |
| art-template | 17,385 | 0.058 | 2.41× faster | 1,259 |
| LiquidJS | 10,923 | 0.092 | 1.51× faster | 1,258 |
| Nunjucks | 9,337 | 0.107 | 1.29× faster | 1,258 |
| Teddy | 7,221 | 0.138 | same | 1,258 |
| Handlebars | 5,343 | 0.187 | 1.35× slower | 1,258 |
| Dust.js | 4,087 | 0.245 | 1.77× slower | 1,258 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 168,096 | 5.9e-3 | 42.29× faster | 492 |
| EJS | 60,295 | 0.017 | 15.17× faster | 492 |
| Eta | 51,778 | 0.019 | 13.03× faster | 478 |
| Lodash template | 48,809 | 0.020 | 12.28× faster | 492 |
| Squirrelly | 31,177 | 0.032 | 7.84× faster | 478 |
| art-template | 25,331 | 0.039 | 6.37× faster | 492 |
| Mustache | 17,143 | 0.058 | 4.31× faster | 454 |
| LiquidJS | 15,657 | 0.064 | 3.94× faster | 492 |
| Nunjucks | 10,213 | 0.098 | 2.57× faster | 492 |
| Handlebars | 5,231 | 0.191 | 1.32× faster | 453 |
| Dust.js | 4,271 | 0.234 | 1.07× faster | 516 |
| Teddy | 3,975 | 0.252 | same | 516 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 90,600 | 0.011 | 15.80× faster | 11,627 |
| Eta | 49,946 | 0.020 | 8.71× faster | 11,425 |
| art-template | 33,380 | 0.030 | 5.82× faster | 11,627 |
| Squirrelly | 32,050 | 0.031 | 5.59× faster | 11,425 |
| Lodash template | 27,031 | 0.037 | 4.71× faster | 11,627 |
| EJS | 19,796 | 0.051 | 3.45× faster | 11,627 |
| Mustache | 17,872 | 0.056 | 3.12× faster | 10,121 |
| Nunjucks | 10,126 | 0.099 | 1.77× faster | 11,627 |
| Handlebars | 8,723 | 0.115 | 1.52× faster | 10,121 |
| Teddy | 5,733 | 0.174 | same | 11,795 |
| Dust.js | 5,532 | 0.181 | 1.04× slower | 11,627 |
| LiquidJS | 4,273 | 0.234 | 1.34× slower | 11,627 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| Eta | 8,533 | 0.117 | 4.44× faster | 237,757 |
| art-template | 6,730 | 0.149 | 3.50× faster | 238,758 |
| Squirrelly | 6,548 | 0.153 | 3.40× faster | 237,757 |
| doT | 4,652 | 0.215 | 2.42× faster | 238,758 |
| Handlebars | 2,655 | 0.377 | 1.38× faster | 233,753 |
| Lodash template | 2,198 | 0.455 | 1.14× faster | 238,758 |
| Dust.js | 2,138 | 0.468 | 1.11× faster | 238,758 |
| Mustache | 2,020 | 0.495 | 1.05× faster | 233,753 |
| Teddy | 1,924 | 0.520 | same | 238,758 |
| Nunjucks | 1,902 | 0.526 | 1.01× slower | 238,758 |
| EJS | 957 | 1.04 | 2.01× slower | 238,758 |
| LiquidJS | 250 | 4.00 | 7.69× slower | 238,758 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 56,250 | 0.018 | 17.11× faster | 10,931 |
| Eta | 46,466 | 0.022 | 14.13× faster | 10,672 |
| Squirrelly | 34,435 | 0.029 | 10.47× faster | 10,672 |
| Lodash template | 21,648 | 0.046 | 6.58× faster | 10,883 |
| Mustache | 10,666 | 0.094 | 3.24× faster | 11,708 |
| EJS | 8,403 | 0.119 | 2.56× faster | 10,883 |
| art-template | 6,924 | 0.144 | 2.11× faster | 10,883 |
| Dust.js | 6,765 | 0.148 | 2.06× faster | 10,883 |
| Nunjucks | 4,912 | 0.204 | 1.49× faster | 10,883 |
| Handlebars | 3,511 | 0.285 | 1.07× faster | 11,648 |
| Teddy | 3,288 | 0.304 | same | 10,958 |
| LiquidJS | 1,410 | 0.709 | 2.33× slower | 10,883 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 34,379 | 0.029 | 31.73× faster | 17,364 |
| Eta | 29,943 | 0.033 | 27.64× faster | 17,067 |
| Squirrelly | 21,818 | 0.046 | 20.14× faster | 17,067 |
| Lodash template | 15,603 | 0.064 | 14.40× faster | 17,308 |
| Mustache | 6,528 | 0.153 | 6.03× faster | 18,837 |
| EJS | 6,400 | 0.156 | 5.91× faster | 17,308 |
| art-template | 5,005 | 0.200 | 4.62× faster | 17,308 |
| Dust.js | 3,592 | 0.278 | 3.32× faster | 17,328 |
| Nunjucks | 3,134 | 0.319 | 2.89× faster | 17,308 |
| Handlebars | 1,970 | 0.508 | 1.82× faster | 18,765 |
| LiquidJS | 1,175 | 0.851 | 1.08× faster | 17,308 |
| Teddy | 1,083 | 0.923 | same | 17,397 |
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

