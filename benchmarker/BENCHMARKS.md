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
| Eta | 6 | 1.33× slower |
| Squirrelly | 6 | 1.39× slower |
| Marko | 6 | 1.65× slower |
| doT | 6 | 2.73× slower |
| art-template | 6 | 2.97× slower |
| Dust.js | 6 | 5.94× slower |
| Handlebars | 6 | 6.39× slower |
| Lodash template | 6 | 7.67× slower |
| Nunjucks | 6 | 9.58× slower |
| Mustache | 6 | 9.85× slower |
| EJS | 6 | 18.06× slower |
| LiquidJS | 6 | 30.70× slower |
| PHP (node-php-runner) | 6 | 3260.88× slower |

### In Node, cold

Geometric mean of the per scenario ratios to Teddy.

| Engine | Scenarios | vs Teddy |
| --- | --: | --- |
| doT | 6 | 13.70× faster |
| Eta | 6 | 11.92× faster |
| Squirrelly | 6 | 9.23× faster |
| art-template | 6 | 3.83× faster |
| Mustache | 6 | 3.66× faster |
| EJS | 6 | 3.63× faster |
| Lodash template | 6 | 3.38× faster |
| LiquidJS | 6 | 1.48× faster |
| Handlebars | 6 | 1.47× faster |
| Nunjucks | 6 | 1.42× faster |
| Dust.js | 6 | 1.33× faster |
| Teddy | 6 | same |
| Marko | 6 | 1.87× slower |
| Pug | 6 | 2.84× slower |
| PHP (node-php-runner) | 6 | 17.85× slower |

### In a browser, cached

Ratios to **Teddy (emitted js)**. Teddy is listed twice because it is the only engine here that renders two different ways: from emitted JavaScript, or by walking a node tree with no build step. [The detail below](#in-a-browser-cached-chromium) says more about both.

| Engine | Scenarios | vs Teddy |
| --- | --: | --- |
| Teddy (emitted js) | 6 | same |
| Pug | 6 | 1.19× slower |
| Eta | 6 | 1.28× slower |
| Squirrelly | 6 | 1.37× slower |
| Marko | 6 | 1.63× slower |
| doT | 6 | 1.90× slower |
| art-template | 6 | 2.38× slower |
| Dust.js | 6 | 4.04× slower |
| Handlebars | 6 | 5.26× slower |
| Mustache | 6 | 6.06× slower |
| Lodash template | 6 | 6.15× slower |
| Teddy (tree walk) | 6 | 6.51× slower |
| Nunjucks | 6 | 6.88× slower |
| EJS | 6 | 12.98× slower |
| LiquidJS | 6 | 59.45× slower |
| PHP (node-php-runner) | 0 | cannot run client-side |

### In a browser, cold

Geometric mean of the per scenario ratios to Teddy.

| Engine | Scenarios | vs Teddy |
| --- | --: | --- |
| doT | 6 | 15.29× faster |
| Eta | 6 | 9.93× faster |
| Squirrelly | 6 | 7.02× faster |
| Lodash template | 6 | 5.46× faster |
| art-template | 6 | 3.80× faster |
| EJS | 6 | 3.67× faster |
| Mustache | 6 | 2.88× faster |
| Nunjucks | 6 | 1.67× faster |
| Dust.js | 6 | 1.27× faster |
| Handlebars | 6 | 1.25× faster |
| Teddy | 6 | same |
| LiquidJS | 6 | 1.25× slower |
| Pug | 0 | compiles ahead of time |
| Marko | 0 | compiles ahead of time |
| PHP (node-php-runner) | 0 | cannot run client-side |

## cached (render only, template already compiled)

### Variables

28 interpolations, one of them escaped html and one of them raw html. Measures the cost of looking a value up in the model and writing it out.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| art-template | 4.13.4 | 1,490,154 | 6.9e-4 | 0.6 | 1.61× faster | 1,259 |
| Teddy | 2.3.5 | 923,107 | 1.1e-3 | 0.1 | same | 1,258 |
| Eta | 4.6.1 | 790,490 | 1.3e-3 | 0.1 | 1.17× slower | 1,258 |
| Marko | 6.5.6 | 773,994 | 1.3e-3 | 0.6 | 1.19× slower | 1,140 |
| Pug | 3.0.4 | 753,320 | 1.3e-3 | 0.2 | 1.23× slower | 1,158 |
| Squirrelly | 10.0.0 | 689,051 | 1.5e-3 | 0.1 | 1.34× slower | 1,258 |
| doT | 1.1.3 | 487,743 | 2.1e-3 | 0.1 | 1.89× slower | 1,275 |
| Handlebars | 4.7.10 | 418,567 | 2.4e-3 | 0.1 | 2.21× slower | 1,258 |
| Nunjucks | 3.2.4 | 354,130 | 2.9e-3 | 0.1 | 2.61× slower | 1,258 |
| Lodash template | 4.18.1 | 288,378 | 3.5e-3 | 0.1 | 3.20× slower | 1,258 |
| Dust.js | 3.0.1 | 281,181 | 3.6e-3 | 0.2 | 3.28× slower | 1,258 |
| Mustache | 4.2.0 | 199,649 | 5.1e-3 | 0.1 | 4.62× slower | 1,278 |
| EJS | 7.0.2 | 148,440 | 6.8e-3 | 0.1 | 6.22× slower | 1,258 |
| LiquidJS | 10.31.0 | 106,483 | 9.5e-3 | 0.1 | 8.67× slower | 1,258 |
| PHP (node-php-runner) | 2.0.0 | 124 | 8.12 | 1.5 | 7454.23× slower | 1,258 |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Squirrelly | 10.0.0 | 12,419,681 | 8.5e-5 | 1.7 | 1.37× faster | 478 |
| art-template | 4.13.4 | 11,788,291 | 8.9e-5 | 1.6 | 1.30× faster | 492 |
| Pug | 3.0.4 | 11,671,848 | 9.3e-5 | 1.6 | 1.29× faster | 410 |
| Eta | 4.6.1 | 11,050,599 | 9.9e-5 | 2.5 | 1.22× faster | 478 |
| Teddy | 2.3.5 | 9,058,541 | 1.2e-4 | 1.2 | same | 516 |
| doT | 1.1.3 | 5,960,400 | 1.7e-4 | 0.1 | 1.52× slower | 492 |
| Marko | 6.5.6 | 3,447,240 | 3.0e-4 | 0.2 | 2.63× slower | 392 |
| Nunjucks | 3.2.4 | 1,403,556 | 7.3e-4 | 0.8 | 6.45× slower | 492 |
| Dust.js | 3.0.1 | 1,138,055 | 8.9e-4 | 0.2 | 7.96× slower | 516 |
| Handlebars | 4.7.10 | 582,110 | 1.8e-3 | 0.2 | 15.56× slower | 453 |
| Lodash template | 4.18.1 | 572,353 | 1.8e-3 | 0.1 | 15.83× slower | 492 |
| Mustache | 4.2.0 | 448,786 | 2.2e-3 | 0.1 | 20.18× slower | 454 |
| EJS | 7.0.2 | 446,236 | 2.3e-3 | 0.1 | 20.30× slower | 492 |
| LiquidJS | 10.31.0 | 203,178 | 5.0e-3 | 0.1 | 44.58× slower | 492 |
| PHP (node-php-runner) | 2.0.0 | 126 | 7.98 | 1.6 | 71852.91× slower | 478 |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 2.3.5 | 349,199 | 2.9e-3 | 0.2 | same | 11,795 |
| art-template | 4.13.4 | 297,461 | 3.4e-3 | 0.2 | 1.17× slower | 11,627 |
| Eta | 4.6.1 | 272,120 | 3.7e-3 | 0.2 | 1.28× slower | 11,425 |
| Pug | 3.0.4 | 244,056 | 4.2e-3 | 0.2 | 1.43× slower | 7,782 |
| Squirrelly | 10.0.0 | 212,923 | 4.8e-3 | 0.2 | 1.64× slower | 11,425 |
| Marko | 6.5.6 | 186,908 | 5.4e-3 | 0.2 | 1.87× slower | 7,474 |
| doT | 1.1.3 | 100,085 | 0.010 | 0.1 | 3.49× slower | 11,627 |
| Handlebars | 4.7.10 | 55,979 | 0.018 | 0.2 | 6.24× slower | 10,121 |
| Dust.js | 3.0.1 | 50,369 | 0.020 | 0.1 | 6.93× slower | 11,627 |
| Mustache | 4.2.0 | 43,763 | 0.023 | 0.1 | 7.98× slower | 10,121 |
| Lodash template | 4.18.1 | 43,422 | 0.023 | 0.1 | 8.04× slower | 11,627 |
| Nunjucks | 3.2.4 | 20,886 | 0.048 | 0.1 | 16.72× slower | 11,627 |
| EJS | 7.0.2 | 20,702 | 0.048 | 0.1 | 16.87× slower | 11,627 |
| LiquidJS | 10.31.0 | 8,500 | 0.118 | 0.2 | 41.08× slower | 11,627 |
| PHP (node-php-runner) | 2.0.0 | 122 | 8.27 | 2.1 | 2864.82× slower | 11,425 |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 2.3.5 | 11,979 | 0.086 | 0.5 | same | 238,758 |
| Eta | 4.6.1 | 9,599 | 0.105 | 0.3 | 1.25× slower | 237,757 |
| art-template | 4.13.4 | 9,000 | 0.113 | 0.4 | 1.33× slower | 238,758 |
| Marko | 6.5.6 | 8,258 | 0.122 | 0.3 | 1.45× slower | 156,732 |
| Pug | 3.0.4 | 7,763 | 0.132 | 0.5 | 1.54× slower | 156,734 |
| Squirrelly | 10.0.0 | 7,632 | 0.132 | 0.3 | 1.57× slower | 237,757 |
| doT | 1.1.3 | 3,272 | 0.307 | 0.4 | 3.66× slower | 238,758 |
| Handlebars | 4.7.10 | 3,191 | 0.318 | 0.5 | 3.75× slower | 233,753 |
| Lodash template | 4.18.1 | 2,093 | 0.479 | 0.2 | 5.72× slower | 238,758 |
| Dust.js | 3.0.1 | 2,049 | 0.489 | 0.2 | 5.85× slower | 238,758 |
| Mustache | 4.2.0 | 1,510 | 0.665 | 0.4 | 7.94× slower | 233,753 |
| Nunjucks | 3.2.4 | 1,382 | 0.725 | 0.2 | 8.67× slower | 238,758 |
| EJS | 7.0.2 | 794 | 1.26 | 0.2 | 15.09× slower | 238,758 |
| LiquidJS | 10.31.0 | 392 | 2.56 | 0.6 | 30.58× slower | 238,758 |
| PHP (node-php-runner) | 2.0.0 | 56.1 | 17.94 | 2.3 | 213.59× slower | 237,757 |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 2.3.5 | 262,794 | 3.9e-3 | 0.2 | same | 10,958 |
| Pug | 3.0.4 | 180,346 | 5.6e-3 | 0.2 | 1.46× slower | 8,611 |
| Marko | 6.5.6 | 165,623 | 6.1e-3 | 0.2 | 1.59× slower | 8,247 |
| Squirrelly | 10.0.0 | 147,256 | 6.9e-3 | 0.2 | 1.78× slower | 10,672 |
| Eta | 4.6.1 | 127,578 | 8.0e-3 | 0.2 | 2.06× slower | 10,672 |
| doT | 1.1.3 | 76,553 | 0.013 | 0.2 | 3.43× slower | 10,931 |
| Dust.js | 3.0.1 | 39,091 | 0.026 | 0.2 | 6.72× slower | 10,883 |
| Lodash template | 4.18.1 | 26,111 | 0.039 | 0.2 | 10.06× slower | 10,883 |
| Handlebars | 4.7.10 | 25,437 | 0.040 | 0.2 | 10.33× slower | 11,648 |
| Mustache | 4.2.0 | 19,708 | 0.051 | 0.2 | 13.33× slower | 11,708 |
| Nunjucks | 3.2.4 | 12,376 | 0.092 | 2.9 | 21.23× slower | 10,883 |
| EJS | 7.0.2 | 7,102 | 0.141 | 0.1 | 37.00× slower | 10,883 |
| art-template | 4.13.4 | 7,048 | 0.148 | 1.4 | 37.28× slower | 10,883 |
| LiquidJS | 10.31.0 | 6,001 | 0.169 | 0.4 | 43.79× slower | 10,883 |
| PHP (node-php-runner) | 2.0.0 | 113 | 8.96 | 2.0 | 2333.78× slower | 10,672 |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 2.3.5 | 173,460 | 5.9e-3 | 0.2 | same | 17,397 |
| Pug | 3.0.4 | 120,832 | 8.4e-3 | 0.2 | 1.44× slower | 11,824 |
| Marko | 6.5.6 | 114,577 | 8.9e-3 | 0.2 | 1.51× slower | 11,438 |
| Squirrelly | 10.0.0 | 107,180 | 9.5e-3 | 0.2 | 1.62× slower | 17,067 |
| Eta | 4.6.1 | 99,850 | 0.010 | 0.2 | 1.74× slower | 17,067 |
| doT | 1.1.3 | 53,265 | 0.019 | 0.1 | 3.26× slower | 17,364 |
| Dust.js | 3.0.1 | 28,247 | 0.036 | 0.2 | 6.14× slower | 17,328 |
| Handlebars | 4.7.10 | 21,155 | 0.048 | 0.3 | 8.20× slower | 18,765 |
| Lodash template | 4.18.1 | 19,923 | 0.050 | 0.2 | 8.71× slower | 17,308 |
| Mustache | 4.2.0 | 14,991 | 0.067 | 0.1 | 11.57× slower | 18,837 |
| Nunjucks | 3.2.4 | 11,590 | 0.102 | 3.2 | 14.97× slower | 17,308 |
| art-template | 4.13.4 | 6,952 | 0.150 | 1.3 | 24.95× slower | 17,308 |
| EJS | 7.0.2 | 5,946 | 0.169 | 0.2 | 29.17× slower | 17,308 |
| LiquidJS | 10.31.0 | 4,408 | 0.229 | 0.4 | 39.35× slower | 17,308 |
| PHP (node-php-runner) | 2.0.0 | 110 | 9.12 | 1.6 | 1571.86× slower | 17,067 |

## cold (compile and render together, engine cache off)

### Variables

28 interpolations, one of them escaped html and one of them raw html. Measures the cost of looking a value up in the model and writing it out.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 41,978 | 0.024 | 0.2 | 11.64× faster | 1,275 |
| EJS | 7.0.2 | 28,578 | 0.035 | 0.2 | 7.93× faster | 1,258 |
| Eta | 4.6.1 | 23,565 | 0.043 | 0.2 | 6.54× faster | 1,258 |
| Squirrelly | 10.0.0 | 18,159 | 0.055 | 0.2 | 5.04× faster | 1,258 |
| art-template | 4.13.4 | 14,100 | 0.073 | 0.6 | 3.91× faster | 1,259 |
| Mustache | 4.2.0 | 10,717 | 0.094 | 0.2 | 2.97× faster | 1,278 |
| LiquidJS | 10.31.0 | 10,474 | 0.099 | 1.0 | 2.90× faster | 1,258 |
| Lodash template | 4.18.1 | 10,086 | 0.103 | 1.5 | 2.80× faster | 1,258 |
| Nunjucks | 3.2.4 | 8,000 | 0.126 | 0.3 | 2.22× faster | 1,258 |
| Teddy | 2.3.5 | 3,606 | 0.286 | 0.9 | same | 1,258 |
| Handlebars | 4.7.10 | 2,920 | 0.346 | 0.4 | 1.23× slower | 1,258 |
| Dust.js | 3.0.1 | 2,215 | 0.454 | 0.4 | 1.63× slower | 1,258 |
| Marko | 6.5.6 | 1,123 | 0.958 | 2.7 | 3.21× slower | 1,140 |
| Pug | 3.0.4 | 488 | 2.06 | 0.6 | 7.39× slower | 1,158 |
| PHP (node-php-runner) | 2.0.0 | 107 | 9.38 | 1.1 | 33.73× slower | 1,258 |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 51,672 | 0.020 | 0.1 | 42.86× faster | 492 |
| EJS | 7.0.2 | 41,708 | 0.024 | 0.2 | 34.59× faster | 492 |
| Eta | 4.6.1 | 25,852 | 0.039 | 0.2 | 21.44× faster | 478 |
| art-template | 4.13.4 | 19,881 | 0.051 | 0.6 | 16.49× faster | 492 |
| Squirrelly | 10.0.0 | 19,348 | 0.052 | 0.2 | 16.05× faster | 478 |
| LiquidJS | 10.31.0 | 16,524 | 0.065 | 1.8 | 13.70× faster | 492 |
| Lodash template | 4.18.1 | 10,907 | 0.095 | 1.5 | 9.05× faster | 492 |
| Mustache | 4.2.0 | 9,800 | 0.103 | 0.2 | 8.13× faster | 454 |
| Nunjucks | 3.2.4 | 6,954 | 0.145 | 0.3 | 5.77× faster | 492 |
| Handlebars | 4.7.10 | 2,910 | 0.348 | 0.5 | 2.41× faster | 453 |
| Dust.js | 3.0.1 | 2,282 | 0.439 | 0.2 | 1.89× faster | 516 |
| Teddy | 2.3.5 | 1,206 | 0.843 | 0.9 | same | 516 |
| Marko | 6.5.6 | 1,013 | 1.03 | 2.1 | 1.19× slower | 392 |
| Pug | 3.0.4 | 873 | 1.15 | 0.4 | 1.38× slower | 410 |
| PHP (node-php-runner) | 2.0.0 | 107 | 9.40 | 1.8 | 11.26× slower | 478 |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 36,404 | 0.028 | 0.2 | 13.14× faster | 11,627 |
| art-template | 4.13.4 | 26,415 | 0.039 | 0.5 | 9.53× faster | 11,627 |
| Eta | 4.6.1 | 26,153 | 0.039 | 0.2 | 9.44× faster | 11,425 |
| Squirrelly | 10.0.0 | 19,549 | 0.052 | 0.2 | 7.06× faster | 11,425 |
| EJS | 7.0.2 | 15,338 | 0.066 | 0.2 | 5.54× faster | 11,627 |
| Mustache | 4.2.0 | 10,660 | 0.094 | 0.2 | 3.85× faster | 10,121 |
| Lodash template | 4.18.1 | 8,213 | 0.125 | 1.0 | 2.96× faster | 11,627 |
| Nunjucks | 3.2.4 | 6,827 | 0.148 | 0.3 | 2.46× faster | 11,627 |
| LiquidJS | 10.31.0 | 5,709 | 0.179 | 0.7 | 2.06× faster | 11,627 |
| Handlebars | 4.7.10 | 4,643 | 0.220 | 0.7 | 1.68× faster | 10,121 |
| Dust.js | 3.0.1 | 2,905 | 0.347 | 0.4 | 1.05× faster | 11,627 |
| Teddy | 2.3.5 | 2,771 | 0.370 | 0.8 | same | 11,795 |
| Marko | 6.5.6 | 1,749 | 0.594 | 1.5 | 1.58× slower | 7,474 |
| Pug | 3.0.4 | 883 | 1.14 | 0.4 | 3.14× slower | 7,782 |
| PHP (node-php-runner) | 2.0.0 | 104 | 9.70 | 1.5 | 26.74× slower | 11,425 |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Eta | 4.6.1 | 7,069 | 0.144 | 0.4 | 2.40× faster | 237,757 |
| art-template | 4.13.4 | 6,885 | 0.148 | 0.5 | 2.34× faster | 238,758 |
| Squirrelly | 10.0.0 | 5,723 | 0.178 | 0.6 | 1.94× faster | 237,757 |
| doT | 1.1.3 | 3,057 | 0.330 | 0.4 | 1.04× faster | 238,758 |
| Teddy | 2.3.5 | 2,948 | 0.346 | 0.8 | same | 238,758 |
| Handlebars | 4.7.10 | 2,193 | 0.461 | 0.5 | 1.34× slower | 233,753 |
| Marko | 6.5.6 | 1,465 | 0.701 | 1.2 | 2.01× slower | 156,732 |
| Mustache | 4.2.0 | 1,422 | 0.706 | 0.4 | 2.07× slower | 233,753 |
| Lodash template | 4.18.1 | 1,335 | 1.12 | 13.5 | 2.21× slower | 238,758 |
| Nunjucks | 3.2.4 | 1,209 | 0.829 | 0.3 | 2.44× slower | 238,758 |
| Dust.js | 3.0.1 | 1,147 | 0.875 | 0.3 | 2.57× slower | 238,758 |
| Pug | 3.0.4 | 904 | 1.12 | 0.7 | 3.26× slower | 156,734 |
| EJS | 7.0.2 | 795 | 1.26 | 0.4 | 3.71× slower | 238,758 |
| LiquidJS | 10.31.0 | 386 | 2.60 | 0.7 | 7.64× slower | 238,758 |
| PHP (node-php-runner) | 2.0.0 | 51.8 | 19.39 | 2.2 | 56.86× slower | 237,757 |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 27,657 | 0.036 | 0.1 | 22.19× faster | 10,931 |
| Eta | 4.6.1 | 25,610 | 0.039 | 0.2 | 20.55× faster | 10,672 |
| Squirrelly | 10.0.0 | 20,676 | 0.049 | 0.2 | 16.59× faster | 10,672 |
| Mustache | 4.2.0 | 6,425 | 0.156 | 0.2 | 5.16× faster | 11,708 |
| Lodash template | 4.18.1 | 5,559 | 0.184 | 1.0 | 4.46× faster | 10,883 |
| Dust.js | 3.0.1 | 3,437 | 0.293 | 0.3 | 2.76× faster | 10,883 |
| Handlebars | 4.7.10 | 1,952 | 0.518 | 0.5 | 1.57× faster | 11,648 |
| EJS | 7.0.2 | 1,770 | 0.567 | 0.3 | 1.42× faster | 10,883 |
| Teddy | 2.3.5 | 1,246 | 0.818 | 1.0 | same | 10,958 |
| art-template | 4.13.4 | 1,130 | 0.897 | 0.8 | 1.10× slower | 10,883 |
| LiquidJS | 10.31.0 | 749 | 1.34 | 0.5 | 1.66× slower | 10,883 |
| Nunjucks | 3.2.4 | 547 | 1.84 | 0.7 | 2.28× slower | 10,883 |
| Marko | 6.5.6 | 461 | 2.25 | 2.3 | 2.70× slower | 8,247 |
| Pug | 3.0.4 | 440 | 2.29 | 0.9 | 2.83× slower | 8,611 |
| PHP (node-php-runner) | 2.0.0 | 98.8 | 10.17 | 1.4 | 12.62× slower | 10,672 |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Eta | 4.6.1 | 18,488 | 0.055 | 0.2 | 43.95× faster | 17,067 |
| doT | 1.1.3 | 18,447 | 0.055 | 0.2 | 43.86× faster | 17,364 |
| Squirrelly | 10.0.0 | 14,151 | 0.072 | 0.3 | 33.64× faster | 17,067 |
| Mustache | 4.2.0 | 4,383 | 0.229 | 0.3 | 10.42× faster | 18,837 |
| Lodash template | 4.18.1 | 4,121 | 0.247 | 0.8 | 9.80× faster | 17,308 |
| Dust.js | 3.0.1 | 1,756 | 0.573 | 0.4 | 4.17× faster | 17,328 |
| EJS | 7.0.2 | 1,646 | 0.613 | 0.6 | 3.91× faster | 17,308 |
| Handlebars | 4.7.10 | 1,110 | 0.913 | 0.8 | 2.64× faster | 18,765 |
| art-template | 4.13.4 | 1,021 | 0.989 | 0.8 | 2.43× faster | 17,308 |
| LiquidJS | 10.31.0 | 677 | 1.48 | 0.5 | 1.61× faster | 17,308 |
| Nunjucks | 3.2.4 | 607 | 1.66 | 0.9 | 1.44× faster | 17,308 |
| Teddy | 2.3.5 | 421 | 2.40 | 1.2 | same | 17,397 |
| Marko | 6.5.6 | 326 | 3.16 | 2.4 | 1.29× slower | 11,438 |
| Pug | 3.0.4 | 236 | 4.25 | 0.6 | 1.78× slower | 11,824 |
| PHP (node-php-runner) | 2.0.0 | 94.6 | 10.62 | 1.6 | 4.44× slower | 17,067 |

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
| art-template | in page | 1,348,431 | 7.4e-4 | 1.35× faster | 1,259 |
| Pug | ahead of time | 1,041,018 | 9.6e-4 | 1.05× faster | 1,158 |
| Teddy (emitted js) | ahead of time | 995,757 | 1.0e-3 | same | 1,258 |
| Eta | in page | 887,303 | 1.1e-3 | 1.12× slower | 1,258 |
| Squirrelly | in page | 855,003 | 1.2e-3 | 1.16× slower | 1,258 |
| Marko | ahead of time | 816,636 | 1.2e-3 | 1.22× slower | 1,140 |
| doT | in page | 645,536 | 1.5e-3 | 1.54× slower | 1,275 |
| Handlebars | in page | 492,791 | 2.0e-3 | 2.02× slower | 1,258 |
| Teddy (tree walk) | in page | 447,305 | 2.2e-3 | 2.23× slower | 1,258 |
| Nunjucks | in page | 427,361 | 2.3e-3 | 2.33× slower | 1,258 |
| Dust.js | in page | 371,296 | 2.7e-3 | 2.68× slower | 1,258 |
| Lodash template | in page | 349,178 | 2.9e-3 | 2.85× slower | 1,258 |
| Mustache | in page | 304,671 | 3.3e-3 | 3.27× slower | 1,278 |
| EJS | in page | 179,637 | 5.6e-3 | 5.54× slower | 1,258 |
| LiquidJS | in page | 68,325 | 0.015 | 14.57× slower | 1,258 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Squirrelly | in page | 7,029,341 | 1.4e-4 | 1.44× faster | 478 |
| art-template | in page | 6,959,386 | 1.4e-4 | 1.43× faster | 492 |
| Pug | ahead of time | 6,760,904 | 1.5e-4 | 1.39× faster | 410 |
| Eta | in page | 6,574,154 | 1.5e-4 | 1.35× faster | 478 |
| doT | in page | 5,517,283 | 1.8e-4 | 1.13× faster | 492 |
| Teddy (emitted js) | ahead of time | 4,871,530 | 2.1e-4 | same | 516 |
| Marko | ahead of time | 2,715,690 | 3.7e-4 | 1.79× slower | 392 |
| Nunjucks | in page | 1,503,682 | 6.7e-4 | 3.24× slower | 492 |
| Dust.js | in page | 1,221,815 | 8.2e-4 | 3.99× slower | 516 |
| Teddy (tree walk) | in page | 872,655 | 1.1e-3 | 5.58× slower | 516 |
| Mustache | in page | 790,396 | 1.3e-3 | 6.16× slower | 454 |
| Lodash template | in page | 710,561 | 1.4e-3 | 6.86× slower | 492 |
| Handlebars | in page | 655,378 | 1.5e-3 | 7.43× slower | 453 |
| EJS | in page | 521,939 | 1.9e-3 | 9.33× slower | 492 |
| LiquidJS | in page | 126,906 | 7.9e-3 | 38.39× slower | 492 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 376,157 | 2.7e-3 | same | 11,795 |
| art-template | in page | 331,132 | 3.0e-3 | 1.14× slower | 11,627 |
| Eta | in page | 315,667 | 3.2e-3 | 1.19× slower | 11,425 |
| Pug | ahead of time | 265,975 | 3.8e-3 | 1.41× slower | 7,782 |
| Squirrelly | in page | 217,506 | 4.6e-3 | 1.73× slower | 11,425 |
| Marko | ahead of time | 191,762 | 5.2e-3 | 1.96× slower | 7,474 |
| doT | in page | 150,031 | 6.7e-3 | 2.51× slower | 11,627 |
| Dust.js | in page | 75,492 | 0.013 | 4.98× slower | 11,627 |
| Handlebars | in page | 64,032 | 0.016 | 5.87× slower | 10,121 |
| Mustache | in page | 62,572 | 0.016 | 6.01× slower | 10,121 |
| Lodash template | in page | 50,269 | 0.020 | 7.48× slower | 11,627 |
| Nunjucks | in page | 31,937 | 0.031 | 11.78× slower | 11,627 |
| Teddy (tree walk) | in page | 28,505 | 0.035 | 13.20× slower | 11,795 |
| EJS | in page | 24,883 | 0.040 | 15.12× slower | 11,627 |
| LiquidJS | in page | 5,586 | 0.179 | 67.34× slower | 11,627 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 12,136 | 0.082 | same | 238,758 |
| Eta | in page | 9,660 | 0.104 | 1.26× slower | 237,757 |
| art-template | in page | 9,210 | 0.109 | 1.32× slower | 238,758 |
| Pug | ahead of time | 8,385 | 0.119 | 1.45× slower | 156,734 |
| Marko | ahead of time | 7,854 | 0.127 | 1.55× slower | 156,732 |
| Squirrelly | in page | 7,759 | 0.129 | 1.56× slower | 237,757 |
| doT | in page | 4,828 | 0.207 | 2.51× slower | 238,758 |
| Handlebars | in page | 3,458 | 0.289 | 3.51× slower | 233,753 |
| Dust.js | in page | 3,019 | 0.331 | 4.02× slower | 238,758 |
| Teddy (tree walk) | in page | 2,412 | 0.415 | 5.03× slower | 238,758 |
| Lodash template | in page | 2,365 | 0.423 | 5.13× slower | 238,758 |
| Mustache | in page | 2,292 | 0.436 | 5.29× slower | 233,753 |
| Nunjucks | in page | 2,126 | 0.470 | 5.71× slower | 238,758 |
| EJS | in page | 981 | 1.02 | 12.37× slower | 238,758 |
| LiquidJS | in page | 278 | 3.60 | 43.65× slower | 238,758 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 284,399 | 3.5e-3 | same | 10,958 |
| Pug | ahead of time | 199,436 | 5.0e-3 | 1.43× slower | 8,611 |
| Marko | ahead of time | 165,793 | 6.0e-3 | 1.72× slower | 8,247 |
| Squirrelly | in page | 155,433 | 6.4e-3 | 1.83× slower | 10,672 |
| Eta | in page | 132,539 | 7.5e-3 | 2.15× slower | 10,672 |
| doT | in page | 120,885 | 8.3e-3 | 2.35× slower | 10,931 |
| Dust.js | in page | 60,925 | 0.016 | 4.67× slower | 10,883 |
| Lodash template | in page | 31,023 | 0.032 | 9.17× slower | 10,883 |
| Mustache | in page | 30,813 | 0.032 | 9.23× slower | 11,708 |
| Handlebars | in page | 30,734 | 0.033 | 9.25× slower | 11,648 |
| Teddy (tree walk) | in page | 26,873 | 0.037 | 10.58× slower | 10,958 |
| Nunjucks | in page | 17,520 | 0.057 | 16.23× slower | 10,883 |
| art-template | in page | 15,476 | 0.065 | 18.38× slower | 10,883 |
| EJS | in page | 11,593 | 0.086 | 24.53× slower | 10,883 |
| LiquidJS | in page | 1,504 | 0.665 | 189.08× slower | 10,883 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 188,472 | 5.3e-3 | same | 17,397 |
| Pug | ahead of time | 132,818 | 7.5e-3 | 1.42× slower | 11,824 |
| Marko | ahead of time | 113,488 | 8.8e-3 | 1.66× slower | 11,438 |
| Squirrelly | in page | 112,861 | 8.9e-3 | 1.67× slower | 17,067 |
| Eta | in page | 112,035 | 8.9e-3 | 1.68× slower | 17,067 |
| doT | in page | 81,816 | 0.012 | 2.30× slower | 17,364 |
| Dust.js | in page | 43,289 | 0.023 | 4.35× slower | 17,328 |
| Handlebars | in page | 25,474 | 0.039 | 7.40× slower | 18,765 |
| Lodash template | in page | 23,866 | 0.042 | 7.90× slower | 17,308 |
| Mustache | in page | 22,519 | 0.044 | 8.37× slower | 18,837 |
| Teddy (tree walk) | in page | 21,607 | 0.046 | 8.72× slower | 17,397 |
| art-template | in page | 14,851 | 0.067 | 12.69× slower | 17,308 |
| Nunjucks | in page | 14,641 | 0.068 | 12.87× slower | 17,308 |
| EJS | in page | 9,360 | 0.107 | 20.14× slower | 17,308 |
| LiquidJS | in page | 1,327 | 0.754 | 142.03× slower | 17,308 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

Engines with nothing a browser can run:

- **PHP (node-php-runner)**: not a javascript engine, so there is nothing a browser can run either way

## In a browser, cold (chromium)

The same scenarios in a browser, timing the compile and one render together, with whatever the engine kept from last time dropped first. This is the browser's answer to the cold mode above: what the first render of a template costs. Only engines that can compile in a browser at all appear, which is what leaves Pug and Marko out of it.

### Variables

28 interpolations, one of them escaped html and one of them raw html. Measures the cost of looking a value up in the model and writing it out.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 112,653 | 8.9e-3 | 15.31× faster | 1,275 |
| EJS | 43,212 | 0.023 | 5.87× faster | 1,258 |
| Eta | 40,932 | 0.024 | 5.56× faster | 1,258 |
| Lodash template | 33,394 | 0.030 | 4.54× faster | 1,258 |
| Squirrelly | 28,998 | 0.034 | 3.94× faster | 1,258 |
| art-template | 17,454 | 0.057 | 2.37× faster | 1,259 |
| Mustache | 17,278 | 0.058 | 2.35× faster | 1,278 |
| LiquidJS | 10,823 | 0.092 | 1.47× faster | 1,258 |
| Nunjucks | 9,299 | 0.108 | 1.26× faster | 1,258 |
| Teddy | 7,358 | 0.136 | same | 1,258 |
| Handlebars | 5,305 | 0.188 | 1.39× slower | 1,258 |
| Dust.js | 4,089 | 0.245 | 1.80× slower | 1,258 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 164,844 | 6.1e-3 | 40.56× faster | 492 |
| EJS | 63,044 | 0.016 | 15.51× faster | 492 |
| Eta | 50,943 | 0.020 | 12.53× faster | 478 |
| Lodash template | 47,171 | 0.021 | 11.61× faster | 492 |
| Squirrelly | 32,199 | 0.031 | 7.92× faster | 478 |
| art-template | 24,644 | 0.041 | 6.06× faster | 492 |
| Mustache | 16,916 | 0.059 | 4.16× faster | 454 |
| LiquidJS | 15,270 | 0.065 | 3.76× faster | 492 |
| Nunjucks | 9,889 | 0.101 | 2.43× faster | 492 |
| Handlebars | 5,225 | 0.191 | 1.29× faster | 453 |
| Dust.js | 4,288 | 0.233 | 1.05× faster | 516 |
| Teddy | 4,064 | 0.246 | same | 516 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 90,773 | 0.011 | 15.23× faster | 11,627 |
| Eta | 47,554 | 0.021 | 7.98× faster | 11,425 |
| art-template | 32,898 | 0.030 | 5.52× faster | 11,627 |
| Squirrelly | 31,717 | 0.032 | 5.32× faster | 11,425 |
| Lodash template | 26,863 | 0.037 | 4.51× faster | 11,627 |
| EJS | 19,776 | 0.051 | 3.32× faster | 11,627 |
| Mustache | 17,472 | 0.057 | 2.93× faster | 10,121 |
| Nunjucks | 10,108 | 0.099 | 1.70× faster | 11,627 |
| Handlebars | 8,604 | 0.116 | 1.44× faster | 10,121 |
| Teddy | 5,961 | 0.168 | same | 11,795 |
| Dust.js | 5,571 | 0.180 | 1.07× slower | 11,627 |
| LiquidJS | 4,337 | 0.231 | 1.37× slower | 11,627 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| Eta | 8,216 | 0.122 | 4.27× faster | 237,757 |
| art-template | 7,484 | 0.134 | 3.89× faster | 238,758 |
| Squirrelly | 6,421 | 0.156 | 3.34× faster | 237,757 |
| doT | 4,652 | 0.215 | 2.42× faster | 238,758 |
| Handlebars | 2,753 | 0.363 | 1.43× faster | 233,753 |
| Lodash template | 2,279 | 0.439 | 1.19× faster | 238,758 |
| Dust.js | 2,082 | 0.480 | 1.08× faster | 238,758 |
| Mustache | 2,034 | 0.492 | 1.06× faster | 233,753 |
| Teddy | 1,922 | 0.520 | same | 238,758 |
| Nunjucks | 1,907 | 0.524 | 1.01× slower | 238,758 |
| EJS | 970 | 1.03 | 1.98× slower | 238,758 |
| LiquidJS | 275 | 3.63 | 6.99× slower | 238,758 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 55,714 | 0.018 | 16.80× faster | 10,931 |
| Eta | 46,252 | 0.022 | 13.95× faster | 10,672 |
| Squirrelly | 33,793 | 0.030 | 10.19× faster | 10,672 |
| Lodash template | 21,086 | 0.047 | 6.36× faster | 10,883 |
| Mustache | 10,527 | 0.095 | 3.18× faster | 11,708 |
| EJS | 8,623 | 0.116 | 2.60× faster | 10,883 |
| art-template | 6,871 | 0.146 | 2.07× faster | 10,883 |
| Dust.js | 6,843 | 0.146 | 2.06× faster | 10,883 |
| Nunjucks | 4,803 | 0.208 | 1.45× faster | 10,883 |
| Handlebars | 3,550 | 0.282 | 1.07× faster | 11,648 |
| Teddy | 3,315 | 0.302 | same | 10,958 |
| LiquidJS | 1,401 | 0.714 | 2.37× slower | 10,883 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 34,480 | 0.029 | 33.21× faster | 17,364 |
| Eta | 30,006 | 0.033 | 28.90× faster | 17,067 |
| Squirrelly | 21,912 | 0.046 | 21.10× faster | 17,067 |
| Lodash template | 15,420 | 0.065 | 14.85× faster | 17,308 |
| EJS | 6,421 | 0.156 | 6.18× faster | 17,308 |
| Mustache | 6,210 | 0.161 | 5.98× faster | 18,837 |
| art-template | 4,890 | 0.205 | 4.71× faster | 17,308 |
| Dust.js | 3,516 | 0.284 | 3.39× faster | 17,328 |
| Nunjucks | 3,037 | 0.329 | 2.93× faster | 17,308 |
| Handlebars | 1,949 | 0.513 | 1.88× faster | 18,765 |
| LiquidJS | 1,135 | 0.881 | 1.09× faster | 17,308 |
| Teddy | 1,038 | 0.963 | same | 17,397 |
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

