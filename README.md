# Stat Calc

A browser-based statistics application for introductory statistics students. The first calculator is a one-sample z-test for a population mean when the population standard deviation is known.

## Run locally

Install [Node.js](https://nodejs.org/) (version 20.19+ or 22.12+) and then run:

```sh
npm install
npm run dev
```

Open the local address printed in the terminal. Use `npm run build` to create a production build and `npm run lint` to check the code.

## One-sample z-test

Enter the sample mean, hypothesized population mean, known population standard deviation, sample size, alternative hypothesis, and significance level. The calculator uses **z = (x̄ − μ₀) / (σ / √n)** and the standard normal distribution to find the p-value. It rejects the null hypothesis when the p-value is less than or equal to α. P-values are calculated using a numerical approximation.

The test assumes independent observations, a random or representative sample, and an approximately normal population or a sufficiently large sample. A z-test is not a substitute for a t-test when the population standard deviation is unknown.

The React interface is in `src/App.tsx`, the calculation is in `src/zTest.ts`, and the styles are in `src/App.css` and `src/index.css`. This separation makes it easier to add more calculators later.
