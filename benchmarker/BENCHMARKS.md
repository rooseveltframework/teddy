# Templating engine benchmarks

These benchmarks were ran on the following hardware:

| | |
| --- | --- |
| Node | v26.9.0 (V8 14.6.202.34-node.32) |
| Platform | Linux 7.0.0-56-generic x64 |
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
| Pug | 6 | 1.30× slower |
| Eta | 6 | 1.49× slower |
| Squirrelly | 6 | 1.58× slower |
| Marko | 6 | 1.66× slower |
| doT | 6 | 3.03× slower |
| art-template | 6 | 3.60× slower |
| Dust.js | 6 | 6.00× slower |
| Handlebars | 6 | 6.59× slower |
| Lodash template | 6 | 8.34× slower |
| Mustache | 6 | 9.41× slower |
| Nunjucks | 6 | 9.78× slower |
| EJS | 6 | 18.18× slower |
| LiquidJS | 6 | 31.30× slower |
| PHP (node-php-runner) | 6 | 4222.63× slower |

### In Node, cold

Geometric mean of the per scenario ratios to Teddy.

| Engine | Scenarios | vs Teddy |
| --- | --: | --- |
| doT | 6 | 17.06× faster |
| Eta | 6 | 14.58× faster |
| Squirrelly | 6 | 11.24× faster |
| art-template | 6 | 4.71× faster |
| Lodash template | 6 | 4.12× faster |
| Mustache | 6 | 3.90× faster |
| EJS | 6 | 3.87× faster |
| LiquidJS | 6 | 2.00× faster |
| Nunjucks | 6 | 1.74× faster |
| Handlebars | 6 | 1.58× faster |
| Dust.js | 6 | 1.56× faster |
| Teddy | 6 | same |
| Marko | 6 | 1.54× slower |
| Pug | 6 | 2.79× slower |
| PHP (node-php-runner) | 6 | 14.97× slower |

### In a browser, cached

Ratios to **Teddy (emitted js)**. Teddy is listed twice because it is the only engine here that renders two different ways: from emitted JavaScript, or by walking a node tree with no build step. [The detail below](#in-a-browser-cached-chromium) says more about both.

| Engine | Scenarios | vs Teddy |
| --- | --: | --- |
| Teddy (emitted js) | 6 | same |
| Eta | 6 | 1.38× slower |
| Pug | 6 | 1.39× slower |
| Squirrelly | 6 | 1.47× slower |
| Marko | 6 | 1.97× slower |
| doT | 6 | 2.03× slower |
| art-template | 6 | 2.62× slower |
| Dust.js | 6 | 3.99× slower |
| Handlebars | 6 | 5.70× slower |
| Teddy (tree walk) | 6 | 6.20× slower |
| Lodash template | 6 | 6.24× slower |
| Nunjucks | 6 | 7.09× slower |
| Mustache | 6 | 8.13× slower |
| EJS | 6 | 13.09× slower |
| LiquidJS | 6 | 60.24× slower |
| PHP (node-php-runner) | 0 | cannot run client-side |

### In a browser, cold

Geometric mean of the per scenario ratios to Teddy.

| Engine | Scenarios | vs Teddy |
| --- | --: | --- |
| doT | 6 | 13.57× faster |
| Eta | 6 | 10.00× faster |
| Squirrelly | 6 | 6.92× faster |
| Lodash template | 6 | 5.22× faster |
| art-template | 6 | 3.79× faster |
| EJS | 6 | 3.73× faster |
| Mustache | 6 | 2.77× faster |
| Nunjucks | 6 | 1.68× faster |
| Dust.js | 6 | 1.23× faster |
| Handlebars | 6 | 1.18× faster |
| Teddy | 6 | same |
| LiquidJS | 6 | 1.16× slower |
| Pug | 0 | compiles ahead of time |
| Marko | 0 | compiles ahead of time |
| PHP (node-php-runner) | 0 | cannot run client-side |

## cached (render only, template already compiled)

### Variables

28 interpolations, one of them escaped html and one of them raw html. Measures the cost of looking a value up in the model and writing it out.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| art-template | 4.13.4 | 1,480,286 | 6.9e-4 | 0.5 | 1.62× faster | 1,259 |
| Teddy | 3.0.0 | 914,189 | 1.1e-3 | 0.1 | same | 1,258 |
| Marko | 6.6.1 | 815,404 | 1.3e-3 | 0.7 | 1.12× slower | 1,140 |
| Eta | 4.6.2 | 801,789 | 1.3e-3 | 0.1 | 1.14× slower | 1,258 |
| Pug | 3.0.4 | 739,328 | 1.4e-3 | 0.1 | 1.24× slower | 1,158 |
| Squirrelly | 10.0.0 | 694,434 | 1.5e-3 | 0.1 | 1.32× slower | 1,258 |
| doT | 1.1.3 | 492,118 | 2.0e-3 | 0.1 | 1.86× slower | 1,275 |
| Handlebars | 4.7.10 | 420,719 | 2.4e-3 | 0.2 | 2.17× slower | 1,258 |
| Nunjucks | 3.2.5 | 352,052 | 2.9e-3 | 0.1 | 2.60× slower | 1,258 |
| Dust.js | 3.0.1 | 287,848 | 3.5e-3 | 0.1 | 3.18× slower | 1,258 |
| Lodash template | 4.18.1 | 284,809 | 3.5e-3 | 0.1 | 3.21× slower | 1,258 |
| Mustache | 4.2.0 | 210,563 | 4.8e-3 | 0.1 | 4.34× slower | 1,278 |
| EJS | 7.0.2 | 151,080 | 6.6e-3 | 0.1 | 6.05× slower | 1,258 |
| LiquidJS | 10.31.2 | 114,897 | 8.8e-3 | 0.1 | 7.96× slower | 1,258 |
| PHP (node-php-runner) | 2.0.1 | 125 | 8.04 | 1.1 | 7324.03× slower | 1,258 |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Squirrelly | 10.0.0 | 12,499,634 | 8.5e-5 | 1.5 | 1.32× faster | 478 |
| art-template | 4.13.4 | 11,519,446 | 9.2e-5 | 1.5 | 1.22× faster | 492 |
| Pug | 3.0.4 | 11,316,155 | 9.8e-5 | 2.9 | 1.20× faster | 410 |
| Eta | 4.6.2 | 10,878,152 | 1.0e-4 | 0.3 | 1.15× faster | 478 |
| Teddy | 3.0.0 | 9,454,232 | 1.1e-4 | 2.3 | same | 516 |
| doT | 1.1.3 | 6,031,319 | 1.7e-4 | 0.1 | 1.57× slower | 492 |
| Marko | 6.6.1 | 3,407,261 | 3.1e-4 | 0.3 | 2.77× slower | 392 |
| Nunjucks | 3.2.5 | 1,406,845 | 7.3e-4 | 0.2 | 6.72× slower | 492 |
| Dust.js | 3.0.1 | 1,125,640 | 9.1e-4 | 0.2 | 8.40× slower | 516 |
| Mustache | 4.2.0 | 640,192 | 1.6e-3 | 0.1 | 14.77× slower | 454 |
| Lodash template | 4.18.1 | 625,558 | 1.6e-3 | 0.1 | 15.11× slower | 492 |
| Handlebars | 4.7.10 | 566,707 | 1.8e-3 | 0.2 | 16.68× slower | 453 |
| EJS | 7.0.2 | 445,820 | 2.3e-3 | 0.1 | 21.21× slower | 492 |
| LiquidJS | 10.31.2 | 206,484 | 4.9e-3 | 0.1 | 45.79× slower | 492 |
| PHP (node-php-runner) | 2.0.1 | 119 | 8.46 | 1.3 | 79567.60× slower | 478 |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 3.0.0 | 352,270 | 2.9e-3 | 0.2 | same | 11,795 |
| art-template | 4.13.4 | 283,764 | 3.6e-3 | 0.2 | 1.24× slower | 11,627 |
| Eta | 4.6.2 | 283,458 | 3.6e-3 | 0.2 | 1.24× slower | 11,425 |
| Pug | 3.0.4 | 241,701 | 4.2e-3 | 0.2 | 1.46× slower | 7,782 |
| Squirrelly | 10.0.0 | 213,252 | 4.8e-3 | 0.2 | 1.65× slower | 11,425 |
| Marko | 6.6.1 | 198,247 | 5.1e-3 | 0.2 | 1.78× slower | 7,474 |
| doT | 1.1.3 | 98,542 | 0.010 | 0.2 | 3.57× slower | 11,627 |
| Handlebars | 4.7.10 | 54,485 | 0.019 | 0.2 | 6.47× slower | 10,121 |
| Dust.js | 3.0.1 | 49,713 | 0.020 | 0.2 | 7.09× slower | 11,627 |
| Lodash template | 4.18.1 | 44,103 | 0.023 | 0.1 | 7.99× slower | 11,627 |
| Mustache | 4.2.0 | 40,748 | 0.026 | 0.4 | 8.65× slower | 10,121 |
| Nunjucks | 3.2.5 | 20,603 | 0.049 | 0.2 | 17.10× slower | 11,627 |
| EJS | 7.0.2 | 20,444 | 0.049 | 0.1 | 17.23× slower | 11,627 |
| LiquidJS | 10.31.2 | 8,669 | 0.116 | 0.2 | 40.63× slower | 11,627 |
| PHP (node-php-runner) | 2.0.1 | 113 | 8.88 | 1.4 | 3113.02× slower | 11,425 |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 3.0.0 | 11,918 | 0.086 | 0.5 | same | 238,758 |
| Eta | 4.6.2 | 8,925 | 0.114 | 0.3 | 1.34× slower | 237,757 |
| art-template | 4.13.4 | 8,731 | 0.117 | 0.5 | 1.37× slower | 238,758 |
| Marko | 6.6.1 | 8,166 | 0.124 | 0.3 | 1.46× slower | 156,732 |
| Pug | 3.0.4 | 7,792 | 0.132 | 0.5 | 1.53× slower | 156,734 |
| Squirrelly | 10.0.0 | 7,672 | 0.132 | 0.3 | 1.55× slower | 237,757 |
| doT | 1.1.3 | 3,190 | 0.316 | 0.4 | 3.74× slower | 238,758 |
| Handlebars | 4.7.10 | 3,072 | 0.331 | 0.6 | 3.88× slower | 233,753 |
| Lodash template | 4.18.1 | 2,080 | 0.482 | 0.3 | 5.73× slower | 238,758 |
| Dust.js | 3.0.1 | 2,038 | 0.492 | 0.2 | 5.85× slower | 238,758 |
| Mustache | 4.2.0 | 1,511 | 0.665 | 0.4 | 7.89× slower | 233,753 |
| Nunjucks | 3.2.5 | 1,317 | 0.761 | 0.3 | 9.05× slower | 238,758 |
| EJS | 7.0.2 | 791 | 1.27 | 0.3 | 15.07× slower | 238,758 |
| LiquidJS | 10.31.2 | 392 | 2.57 | 0.8 | 30.42× slower | 238,758 |
| PHP (node-php-runner) | 2.0.1 | 54.2 | 18.56 | 2.2 | 219.89× slower | 237,757 |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 3.0.0 | 259,499 | 3.9e-3 | 0.2 | same | 10,958 |
| Pug | 3.0.4 | 180,088 | 5.6e-3 | 0.2 | 1.44× slower | 8,611 |
| Marko | 6.6.1 | 157,644 | 6.5e-3 | 0.2 | 1.65× slower | 8,247 |
| Squirrelly | 10.0.0 | 145,260 | 7.0e-3 | 0.2 | 1.79× slower | 10,672 |
| Eta | 4.6.2 | 120,085 | 8.5e-3 | 0.2 | 2.16× slower | 10,672 |
| doT | 1.1.3 | 75,867 | 0.014 | 0.9 | 3.42× slower | 10,931 |
| Dust.js | 3.0.1 | 39,395 | 0.026 | 0.2 | 6.59× slower | 10,883 |
| Lodash template | 4.18.1 | 26,033 | 0.039 | 0.4 | 9.97× slower | 10,883 |
| Handlebars | 4.7.10 | 24,515 | 0.041 | 0.2 | 10.59× slower | 11,648 |
| Mustache | 4.2.0 | 19,134 | 0.053 | 0.2 | 13.56× slower | 11,708 |
| Nunjucks | 3.2.5 | 12,367 | 0.092 | 2.8 | 20.98× slower | 10,883 |
| EJS | 7.0.2 | 7,136 | 0.141 | 0.2 | 36.37× slower | 10,883 |
| art-template | 4.13.4 | 6,606 | 0.161 | 1.7 | 39.28× slower | 10,883 |
| LiquidJS | 10.31.2 | 5,737 | 0.176 | 0.4 | 45.23× slower | 10,883 |
| PHP (node-php-runner) | 2.0.1 | 112 | 9.01 | 1.3 | 2326.56× slower | 10,672 |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| Teddy | 3.0.0 | 178,707 | 5.7e-3 | 0.2 | same | 17,397 |
| Pug | 3.0.4 | 121,393 | 8.4e-3 | 0.2 | 1.47× slower | 11,824 |
| Marko | 6.6.1 | 115,371 | 8.8e-3 | 0.2 | 1.55× slower | 11,438 |
| Eta | 4.6.2 | 58,815 | 0.020 | 1.0 | 3.04× slower | 17,067 |
| Squirrelly | 10.0.0 | 53,360 | 0.022 | 1.4 | 3.35× slower | 17,067 |
| doT | 1.1.3 | 30,722 | 0.037 | 1.2 | 5.82× slower | 17,364 |
| Dust.js | 3.0.1 | 27,995 | 0.036 | 0.2 | 6.38× slower | 17,328 |
| Handlebars | 4.7.10 | 20,962 | 0.048 | 0.2 | 8.53× slower | 18,765 |
| Mustache | 4.2.0 | 15,248 | 0.066 | 0.2 | 11.72× slower | 18,837 |
| Lodash template | 4.18.1 | 11,769 | 0.092 | 0.9 | 15.19× slower | 17,308 |
| Nunjucks | 3.2.5 | 11,586 | 0.101 | 3.2 | 15.42× slower | 17,308 |
| EJS | 7.0.2 | 6,003 | 0.167 | 0.2 | 29.77× slower | 17,308 |
| LiquidJS | 10.31.2 | 3,867 | 0.277 | 1.3 | 46.21× slower | 17,308 |
| art-template | 4.13.4 | 2,748 | 0.436 | 5.5 | 65.02× slower | 17,308 |
| PHP (node-php-runner) | 2.0.1 | 29.3 | 34.64 | 4.4 | 6108.07× slower | 17,067 |

## cold (compile and render together, engine cache off)

### Variables

28 interpolations, one of them escaped html and one of them raw html. Measures the cost of looking a value up in the model and writing it out.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 42,919 | 0.024 | 0.2 | 12.08× faster | 1,275 |
| EJS | 7.0.2 | 29,605 | 0.034 | 0.2 | 8.33× faster | 1,258 |
| Eta | 4.6.2 | 23,810 | 0.042 | 0.1 | 6.70× faster | 1,258 |
| Squirrelly | 10.0.0 | 18,145 | 0.055 | 0.2 | 5.11× faster | 1,258 |
| art-template | 4.13.4 | 14,439 | 0.071 | 0.5 | 4.07× faster | 1,259 |
| LiquidJS | 10.31.2 | 13,457 | 0.080 | 1.7 | 3.79× faster | 1,258 |
| Mustache | 4.2.0 | 10,852 | 0.093 | 0.3 | 3.06× faster | 1,278 |
| Lodash template | 4.18.1 | 10,169 | 0.102 | 1.6 | 2.86× faster | 1,258 |
| Nunjucks | 3.2.5 | 8,125 | 0.124 | 0.2 | 2.29× faster | 1,258 |
| Teddy | 3.0.0 | 3,552 | 0.289 | 0.9 | same | 1,258 |
| Handlebars | 4.7.10 | 2,905 | 0.348 | 0.5 | 1.22× slower | 1,258 |
| Dust.js | 3.0.1 | 2,275 | 0.441 | 0.3 | 1.56× slower | 1,258 |
| Marko | 6.6.1 | 1,143 | 0.940 | 2.8 | 3.11× slower | 1,140 |
| Pug | 3.0.4 | 501 | 2.00 | 0.5 | 7.09× slower | 1,158 |
| PHP (node-php-runner) | 2.0.1 | 106 | 9.49 | 1.2 | 33.58× slower | 1,258 |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 52,387 | 0.019 | 0.2 | 45.76× faster | 492 |
| EJS | 7.0.2 | 39,697 | 0.026 | 0.2 | 34.68× faster | 492 |
| Eta | 4.6.2 | 25,190 | 0.040 | 0.2 | 22.00× faster | 478 |
| art-template | 4.13.4 | 19,097 | 0.054 | 0.6 | 16.68× faster | 492 |
| Squirrelly | 10.0.0 | 18,930 | 0.053 | 0.2 | 16.54× faster | 478 |
| LiquidJS | 10.31.2 | 17,627 | 0.063 | 2.1 | 15.40× faster | 492 |
| Lodash template | 4.18.1 | 10,438 | 0.102 | 1.7 | 9.12× faster | 492 |
| Mustache | 4.2.0 | 9,691 | 0.104 | 0.3 | 8.47× faster | 454 |
| Nunjucks | 3.2.5 | 6,838 | 0.147 | 0.3 | 5.97× faster | 492 |
| Handlebars | 4.7.10 | 2,904 | 0.351 | 0.6 | 2.54× faster | 453 |
| Dust.js | 3.0.1 | 2,209 | 0.459 | 0.6 | 1.93× faster | 516 |
| Teddy | 3.0.0 | 1,145 | 0.891 | 1.1 | same | 516 |
| Marko | 6.6.1 | 1,001 | 1.05 | 2.3 | 1.14× slower | 392 |
| Pug | 3.0.4 | 845 | 1.19 | 0.7 | 1.35× slower | 410 |
| PHP (node-php-runner) | 2.0.1 | 101 | 9.98 | 1.1 | 11.39× slower | 478 |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 34,874 | 0.029 | 0.3 | 13.25× faster | 11,627 |
| art-template | 4.13.4 | 26,013 | 0.040 | 0.6 | 9.89× faster | 11,627 |
| Eta | 4.6.2 | 25,444 | 0.040 | 0.4 | 9.67× faster | 11,425 |
| Squirrelly | 10.0.0 | 18,413 | 0.056 | 0.4 | 7.00× faster | 11,425 |
| EJS | 7.0.2 | 15,290 | 0.066 | 0.3 | 5.81× faster | 11,627 |
| Mustache | 4.2.0 | 10,315 | 0.098 | 0.3 | 3.92× faster | 10,121 |
| Lodash template | 4.18.1 | 7,813 | 0.132 | 1.0 | 2.97× faster | 11,627 |
| Nunjucks | 3.2.5 | 6,676 | 0.153 | 0.5 | 2.54× faster | 11,627 |
| LiquidJS | 10.31.2 | 6,063 | 0.169 | 0.7 | 2.30× faster | 11,627 |
| Handlebars | 4.7.10 | 4,585 | 0.223 | 0.7 | 1.74× faster | 10,121 |
| Dust.js | 3.0.1 | 2,881 | 0.351 | 0.4 | 1.09× faster | 11,627 |
| Teddy | 3.0.0 | 2,631 | 0.390 | 0.9 | same | 11,795 |
| Marko | 6.6.1 | 1,731 | 0.599 | 1.6 | 1.52× slower | 7,474 |
| Pug | 3.0.4 | 874 | 1.15 | 0.5 | 3.01× slower | 7,782 |
| PHP (node-php-runner) | 2.0.1 | 93.9 | 10.74 | 1.9 | 28.03× slower | 11,425 |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| art-template | 4.13.4 | 6,951 | 0.147 | 0.5 | 2.42× faster | 238,758 |
| Eta | 4.6.2 | 6,849 | 0.148 | 0.4 | 2.39× faster | 237,757 |
| Squirrelly | 10.0.0 | 5,577 | 0.183 | 0.5 | 1.94× faster | 237,757 |
| doT | 1.1.3 | 3,075 | 0.328 | 0.4 | 1.07× faster | 238,758 |
| Teddy | 3.0.0 | 2,871 | 0.357 | 0.9 | same | 238,758 |
| Handlebars | 4.7.10 | 2,101 | 0.480 | 0.5 | 1.37× slower | 233,753 |
| Mustache | 4.2.0 | 1,422 | 0.707 | 0.4 | 2.02× slower | 233,753 |
| Marko | 6.6.1 | 1,417 | 0.729 | 1.6 | 2.03× slower | 156,732 |
| Lodash template | 4.18.1 | 1,294 | 1.18 | 13.8 | 2.22× slower | 238,758 |
| Nunjucks | 3.2.5 | 1,173 | 0.855 | 0.4 | 2.45× slower | 238,758 |
| Dust.js | 3.0.1 | 1,152 | 0.870 | 0.3 | 2.49× slower | 238,758 |
| Pug | 3.0.4 | 889 | 1.14 | 0.7 | 3.23× slower | 156,734 |
| EJS | 7.0.2 | 769 | 1.30 | 0.3 | 3.73× slower | 238,758 |
| LiquidJS | 10.31.2 | 363 | 2.77 | 0.8 | 7.90× slower | 238,758 |
| PHP (node-php-runner) | 2.0.1 | 50.1 | 20.10 | 2.5 | 57.33× slower | 237,757 |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 27,846 | 0.036 | 0.1 | 23.69× faster | 10,931 |
| Eta | 4.6.2 | 25,452 | 0.040 | 0.2 | 21.66× faster | 10,672 |
| Squirrelly | 10.0.0 | 20,539 | 0.049 | 0.2 | 17.48× faster | 10,672 |
| Mustache | 4.2.0 | 6,131 | 0.165 | 0.3 | 5.22× faster | 11,708 |
| Lodash template | 4.18.1 | 5,555 | 0.184 | 1.1 | 4.73× faster | 10,883 |
| Dust.js | 3.0.1 | 3,301 | 0.306 | 0.4 | 2.81× faster | 10,883 |
| Handlebars | 4.7.10 | 1,891 | 0.538 | 0.8 | 1.61× faster | 11,648 |
| EJS | 7.0.2 | 1,795 | 0.560 | 0.4 | 1.53× faster | 10,883 |
| Teddy | 3.0.0 | 1,175 | 0.866 | 1.0 | same | 10,958 |
| art-template | 4.13.4 | 1,120 | 0.902 | 0.8 | 1.05× slower | 10,883 |
| LiquidJS | 10.31.2 | 847 | 1.18 | 0.4 | 1.39× slower | 10,883 |
| Nunjucks | 3.2.5 | 543 | 1.85 | 0.6 | 2.16× slower | 10,883 |
| Marko | 6.6.1 | 478 | 2.16 | 2.1 | 2.46× slower | 8,247 |
| Pug | 3.0.4 | 434 | 2.31 | 0.7 | 2.71× slower | 8,611 |
| PHP (node-php-runner) | 2.0.1 | 96.7 | 10.39 | 1.5 | 12.15× slower | 10,672 |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Version | Renders/sec | Mean ms | ± % | vs Teddy | Output bytes |
| --- | --- | --: | --: | --: | --- | --: |
| doT | 1.1.3 | 18,471 | 0.055 | 0.2 | 132.61× faster | 17,364 |
| Eta | 4.6.2 | 18,174 | 0.055 | 0.2 | 130.48× faster | 17,067 |
| Squirrelly | 10.0.0 | 14,020 | 0.072 | 0.2 | 100.65× faster | 17,067 |
| Lodash template | 4.18.1 | 4,116 | 0.248 | 0.9 | 29.55× faster | 17,308 |
| Mustache | 4.2.0 | 1,863 | 0.612 | 2.0 | 13.37× faster | 18,837 |
| Dust.js | 3.0.1 | 1,302 | 0.816 | 1.6 | 9.35× faster | 17,328 |
| art-template | 4.13.4 | 982 | 1.03 | 0.8 | 7.05× faster | 17,308 |
| LiquidJS | 10.31.2 | 735 | 1.37 | 0.5 | 5.27× faster | 17,308 |
| EJS | 7.0.2 | 686 | 1.53 | 1.8 | 4.92× faster | 17,308 |
| Nunjucks | 3.2.5 | 582 | 1.73 | 0.8 | 4.18× faster | 17,308 |
| Handlebars | 4.7.10 | 504 | 2.17 | 3.0 | 3.62× faster | 18,765 |
| Marko | 6.6.1 | 276 | 4.24 | 7.1 | 1.98× faster | 11,438 |
| Teddy | 3.0.0 | 139 | 7.67 | 4.9 | same | 17,397 |
| PHP (node-php-runner) | 2.0.1 | 92.4 | 10.86 | 1.4 | 1.51× slower | 17,067 |
| Pug | 3.0.4 | 74.5 | 13.89 | 4.4 | 1.87× slower | 11,824 |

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
| art-template | in page | 1,402,690 | 7.1e-4 | 1.28× faster | 1,259 |
| Teddy (emitted js) | ahead of time | 1,095,536 | 9.1e-4 | same | 1,258 |
| Pug | ahead of time | 1,071,659 | 9.3e-4 | 1.02× slower | 1,158 |
| Eta | in page | 892,116 | 1.1e-3 | 1.23× slower | 1,258 |
| Squirrelly | in page | 860,330 | 1.2e-3 | 1.27× slower | 1,258 |
| Marko | ahead of time | 799,223 | 1.3e-3 | 1.37× slower | 1,140 |
| doT | in page | 651,213 | 1.5e-3 | 1.68× slower | 1,275 |
| Teddy (tree walk) | in page | 536,356 | 1.9e-3 | 2.04× slower | 1,258 |
| Handlebars | in page | 504,692 | 2.0e-3 | 2.17× slower | 1,258 |
| Nunjucks | in page | 427,699 | 2.3e-3 | 2.56× slower | 1,258 |
| Dust.js | in page | 387,310 | 2.6e-3 | 2.83× slower | 1,258 |
| Lodash template | in page | 364,810 | 2.7e-3 | 3.00× slower | 1,258 |
| EJS | in page | 193,488 | 5.2e-3 | 5.66× slower | 1,258 |
| Mustache | in page | 187,152 | 5.3e-3 | 5.85× slower | 1,278 |
| LiquidJS | in page | 69,302 | 0.014 | 15.81× slower | 1,258 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Squirrelly | in page | 7,080,313 | 1.4e-4 | 1.21× faster | 478 |
| art-template | in page | 6,922,002 | 1.4e-4 | 1.19× faster | 492 |
| Pug | ahead of time | 6,800,394 | 1.5e-4 | 1.17× faster | 410 |
| Eta | in page | 6,748,132 | 1.5e-4 | 1.16× faster | 478 |
| doT | in page | 5,841,137 | 1.7e-4 | same | 492 |
| Teddy (emitted js) | ahead of time | 5,836,013 | 1.7e-4 | same | 516 |
| Marko | ahead of time | 2,468,934 | 4.1e-4 | 2.36× slower | 392 |
| Nunjucks | in page | 1,549,570 | 6.5e-4 | 3.77× slower | 492 |
| Dust.js | in page | 1,228,145 | 8.1e-4 | 4.75× slower | 516 |
| Teddy (tree walk) | in page | 920,511 | 1.1e-3 | 6.34× slower | 516 |
| Lodash template | in page | 766,309 | 1.3e-3 | 7.62× slower | 492 |
| Handlebars | in page | 650,067 | 1.5e-3 | 8.98× slower | 453 |
| EJS | in page | 568,395 | 1.8e-3 | 10.27× slower | 492 |
| Mustache | in page | 449,815 | 2.2e-3 | 12.97× slower | 454 |
| LiquidJS | in page | 130,531 | 7.7e-3 | 44.71× slower | 492 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 408,289 | 2.4e-3 | same | 11,795 |
| art-template | in page | 314,943 | 3.2e-3 | 1.30× slower | 11,627 |
| Eta | in page | 308,936 | 3.2e-3 | 1.32× slower | 11,425 |
| Pug | ahead of time | 274,678 | 3.6e-3 | 1.49× slower | 7,782 |
| Squirrelly | in page | 225,269 | 4.4e-3 | 1.81× slower | 11,425 |
| Marko | ahead of time | 199,250 | 5.0e-3 | 2.05× slower | 7,474 |
| doT | in page | 155,604 | 6.4e-3 | 2.62× slower | 11,627 |
| Dust.js | in page | 88,650 | 0.011 | 4.61× slower | 11,627 |
| Handlebars | in page | 66,356 | 0.015 | 6.15× slower | 10,121 |
| Mustache | in page | 60,833 | 0.016 | 6.71× slower | 10,121 |
| Lodash template | in page | 54,798 | 0.018 | 7.45× slower | 11,627 |
| Nunjucks | in page | 34,312 | 0.029 | 11.90× slower | 11,627 |
| Teddy (tree walk) | in page | 30,995 | 0.032 | 13.17× slower | 11,795 |
| EJS | in page | 27,443 | 0.036 | 14.88× slower | 11,627 |
| LiquidJS | in page | 5,547 | 0.180 | 73.61× slower | 11,627 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 12,567 | 0.080 | same | 238,758 |
| Eta | in page | 9,790 | 0.102 | 1.28× slower | 237,757 |
| art-template | in page | 9,102 | 0.110 | 1.38× slower | 238,758 |
| Pug | ahead of time | 8,449 | 0.118 | 1.49× slower | 156,734 |
| Marko | ahead of time | 8,071 | 0.124 | 1.56× slower | 156,732 |
| Squirrelly | in page | 7,984 | 0.125 | 1.57× slower | 237,757 |
| doT | in page | 4,950 | 0.202 | 2.54× slower | 238,758 |
| Dust.js | in page | 3,645 | 0.274 | 3.45× slower | 238,758 |
| Handlebars | in page | 3,592 | 0.278 | 3.50× slower | 233,753 |
| Teddy (tree walk) | in page | 2,869 | 0.349 | 4.38× slower | 238,758 |
| Lodash template | in page | 2,534 | 0.395 | 4.96× slower | 238,758 |
| Nunjucks | in page | 2,271 | 0.440 | 5.53× slower | 238,758 |
| Mustache | in page | 2,252 | 0.444 | 5.58× slower | 233,753 |
| EJS | in page | 1,054 | 0.949 | 11.92× slower | 238,758 |
| LiquidJS | in page | 288 | 3.47 | 43.60× slower | 238,758 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 295,373 | 3.4e-3 | same | 10,958 |
| Pug | ahead of time | 202,325 | 4.9e-3 | 1.46× slower | 8,611 |
| Marko | ahead of time | 168,633 | 5.9e-3 | 1.75× slower | 8,247 |
| Squirrelly | in page | 151,407 | 6.6e-3 | 1.95× slower | 10,672 |
| Eta | in page | 137,203 | 7.3e-3 | 2.15× slower | 10,672 |
| doT | in page | 115,638 | 8.6e-3 | 2.55× slower | 10,931 |
| Dust.js | in page | 67,052 | 0.015 | 4.41× slower | 10,883 |
| Lodash template | in page | 32,532 | 0.031 | 9.08× slower | 10,883 |
| Teddy (tree walk) | in page | 31,366 | 0.032 | 9.42× slower | 10,958 |
| Mustache | in page | 29,455 | 0.034 | 10.03× slower | 11,708 |
| Handlebars | in page | 28,214 | 0.035 | 10.47× slower | 11,648 |
| Nunjucks | in page | 18,406 | 0.054 | 16.05× slower | 10,883 |
| art-template | in page | 14,734 | 0.068 | 20.05× slower | 10,883 |
| EJS | in page | 12,282 | 0.081 | 24.05× slower | 10,883 |
| LiquidJS | in page | 1,787 | 0.560 | 165.32× slower | 10,883 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Compiled | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --- | --: | --: | --- | --: |
| Teddy (emitted js) | ahead of time | 195,884 | 5.1e-3 | same | 17,397 |
| Squirrelly | in page | 113,739 | 8.8e-3 | 1.72× slower | 17,067 |
| Eta | in page | 109,996 | 9.1e-3 | 1.78× slower | 17,067 |
| doT | in page | 81,133 | 0.012 | 2.41× slower | 17,364 |
| Pug | ahead of time | 75,476 | 0.013 | 2.60× slower | 11,824 |
| Marko | ahead of time | 60,557 | 0.017 | 3.23× slower | 11,438 |
| Dust.js | in page | 45,657 | 0.022 | 4.29× slower | 17,328 |
| Lodash template | in page | 25,575 | 0.039 | 7.66× slower | 17,308 |
| Handlebars | in page | 25,130 | 0.040 | 7.79× slower | 18,765 |
| Teddy (tree walk) | in page | 24,286 | 0.041 | 8.07× slower | 17,397 |
| Mustache | in page | 19,282 | 0.052 | 10.16× slower | 18,837 |
| Nunjucks | in page | 15,763 | 0.063 | 12.43× slower | 17,308 |
| art-template | in page | 14,221 | 0.070 | 13.77× slower | 17,308 |
| EJS | in page | 9,678 | 0.103 | 20.24× slower | 17,308 |
| LiquidJS | in page | 1,537 | 0.651 | 127.43× slower | 17,308 |
| PHP (node-php-runner) | — | — | — | cannot run client-side | — |

Engines with nothing a browser can run:

- **PHP (node-php-runner)**: not a javascript engine, so there is nothing a browser can run either way

## In a browser, cold (chromium)

The same scenarios in a browser, timing the compile and one render together, with whatever the engine kept from last time dropped first. This is the browser's answer to the cold mode above: what the first render of a template costs. Only engines that can compile in a browser at all appear, which is what leaves Pug and Marko out of it.

### Variables

28 interpolations, one of them escaped html and one of them raw html. Measures the cost of looking a value up in the model and writing it out.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 105,876 | 9.4e-3 | 14.59× faster | 1,275 |
| EJS | 42,950 | 0.023 | 5.92× faster | 1,258 |
| Eta | 39,286 | 0.025 | 5.41× faster | 1,258 |
| Lodash template | 32,158 | 0.031 | 4.43× faster | 1,258 |
| Squirrelly | 28,274 | 0.035 | 3.90× faster | 1,258 |
| art-template | 17,336 | 0.058 | 2.39× faster | 1,259 |
| Mustache | 15,305 | 0.065 | 2.11× faster | 1,278 |
| LiquidJS | 10,656 | 0.094 | 1.47× faster | 1,258 |
| Nunjucks | 7,370 | 0.136 | 1.02× faster | 1,258 |
| Teddy | 7,256 | 0.138 | same | 1,258 |
| Handlebars | 4,417 | 0.226 | 1.64× slower | 1,258 |
| Dust.js | 3,164 | 0.316 | 2.29× slower | 1,258 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Conditionals

8 branches: if/else, an else-if chain, a negation, a boolean pair, and an inline attribute condition. Measures the cost of evaluating a branch and discarding the branch not taken.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 82,513 | 0.012 | 21.20× faster | 492 |
| EJS | 61,575 | 0.016 | 15.82× faster | 492 |
| Eta | 49,980 | 0.020 | 12.84× faster | 478 |
| Lodash template | 28,086 | 0.036 | 7.22× faster | 492 |
| Squirrelly | 27,444 | 0.036 | 7.05× faster | 478 |
| art-template | 21,091 | 0.047 | 5.42× faster | 492 |
| LiquidJS | 17,251 | 0.058 | 4.43× faster | 492 |
| Mustache | 16,956 | 0.059 | 4.36× faster | 454 |
| Nunjucks | 10,784 | 0.093 | 2.77× faster | 492 |
| Handlebars | 5,199 | 0.192 | 1.34× faster | 453 |
| Dust.js | 4,438 | 0.225 | 1.14× faster | 516 |
| Teddy | 3,892 | 0.257 | same | 516 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Loops

24 products, each with a branch and a nested loop over 3 tags. Measures nested iteration with per-iteration branching.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 82,386 | 0.012 | 16.96× faster | 11,627 |
| Eta | 44,610 | 0.022 | 9.18× faster | 11,425 |
| art-template | 32,820 | 0.030 | 6.76× faster | 11,627 |
| Squirrelly | 29,586 | 0.034 | 6.09× faster | 11,425 |
| Lodash template | 26,359 | 0.038 | 5.43× faster | 11,627 |
| EJS | 17,593 | 0.057 | 3.62× faster | 11,627 |
| Mustache | 13,147 | 0.076 | 2.71× faster | 10,121 |
| Nunjucks | 8,719 | 0.115 | 1.79× faster | 11,627 |
| Handlebars | 6,800 | 0.147 | 1.40× faster | 10,121 |
| Teddy | 4,858 | 0.206 | same | 11,795 |
| Dust.js | 4,674 | 0.214 | 1.04× slower | 11,627 |
| LiquidJS | 3,799 | 0.263 | 1.28× slower | 11,627 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Large table

1,000 rows of 7 cells, one of them conditional. Measures how the engine scales when the same small body is rendered many times.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| Eta | 8,437 | 0.119 | 4.07× faster | 237,757 |
| art-template | 7,728 | 0.129 | 3.73× faster | 238,758 |
| Squirrelly | 6,576 | 0.152 | 3.17× faster | 237,757 |
| doT | 4,673 | 0.214 | 2.25× faster | 238,758 |
| Handlebars | 2,652 | 0.377 | 1.28× faster | 233,753 |
| Lodash template | 2,412 | 0.415 | 1.16× faster | 238,758 |
| Dust.js | 2,113 | 0.473 | 1.02× faster | 238,758 |
| Teddy | 2,074 | 0.482 | same | 238,758 |
| Nunjucks | 2,021 | 0.495 | 1.03× slower | 238,758 |
| Mustache | 1,929 | 0.519 | 1.08× slower | 233,753 |
| EJS | 1,001 | 0.999 | 2.07× slower | 238,758 |
| LiquidJS | 259 | 3.85 | 8.00× slower | 238,758 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Partials

a shell that pulls in a header and a footer once and a product partial 24 times. Measures the per-call overhead of including another template.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 55,656 | 0.018 | 15.87× faster | 10,931 |
| Eta | 45,806 | 0.022 | 13.06× faster | 10,672 |
| Squirrelly | 34,209 | 0.029 | 9.75× faster | 10,672 |
| Lodash template | 22,336 | 0.045 | 6.37× faster | 10,883 |
| Mustache | 10,741 | 0.093 | 3.06× faster | 11,708 |
| EJS | 8,935 | 0.112 | 2.55× faster | 10,883 |
| Dust.js | 6,966 | 0.144 | 1.99× faster | 10,883 |
| art-template | 6,701 | 0.149 | 1.91× faster | 10,883 |
| Nunjucks | 5,123 | 0.195 | 1.46× faster | 10,883 |
| Handlebars | 3,611 | 0.277 | 1.03× faster | 11,648 |
| Teddy | 3,508 | 0.285 | same | 10,958 |
| LiquidJS | 1,694 | 0.590 | 2.07× slower | 10,883 |
| Pug | — | — | compiles ahead of time | — |
| Marko | — | — | compiles ahead of time | — |
| PHP (node-php-runner) | — | — | cannot run client-side | — |

### Full page

a complete document: head, header, banner, else-if chain, 24 products, a 25 row table, footer. Measures everything above at once, which is the closest thing here to a real request.

| Engine | Renders/sec | Mean ms | vs Teddy | Output bytes |
| --- | --: | --: | --- | --: |
| doT | 34,645 | 0.029 | 33.32× faster | 17,364 |
| Eta | 30,670 | 0.033 | 29.50× faster | 17,067 |
| Squirrelly | 22,055 | 0.045 | 21.21× faster | 17,067 |
| Lodash template | 16,412 | 0.061 | 15.79× faster | 17,308 |
| EJS | 6,757 | 0.148 | 6.50× faster | 17,308 |
| Mustache | 6,595 | 0.152 | 6.34× faster | 18,837 |
| art-template | 4,958 | 0.202 | 4.77× faster | 17,308 |
| Dust.js | 3,700 | 0.270 | 3.56× faster | 17,328 |
| Nunjucks | 3,236 | 0.309 | 3.11× faster | 17,308 |
| Handlebars | 1,918 | 0.521 | 1.84× faster | 18,765 |
| LiquidJS | 1,371 | 0.730 | 1.32× faster | 17,308 |
| Teddy | 1,040 | 0.962 | same | 17,397 |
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

