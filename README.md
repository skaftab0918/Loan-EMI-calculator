# Loan EMI Calculator

A small React component that calculates the monthly EMI and total interest for a loan.

## Run it

```bash
npm install
npm run dev     # start dev server
npm test        # run unit tests
npm run build   # production build
```

## Features

- Inputs for loan amount (₹), annual interest rate (%) and tenure (years or months)
- Validation: required fields, numeric only, sensible ranges (₹1,000 – ₹10 crore, 0–50% p.a., 1–30 years / 1–360 months), whole-number tenure
- Errors show after a field is left, are linked to the input via `aria-describedby`, and results update live once all inputs are valid
- Output: monthly EMI, total interest, total payable, and a principal-vs-interest bar
- Amounts formatted in Indian numbering (₹5,00,000) using `Intl.NumberFormat("en-IN")`
- Responsive, keyboard-accessible, respects reduced motion

## Formula

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

`P` = principal, `r` = monthly rate (annual rate ÷ 12 ÷ 100), `n` = tenure in months. A 0% rate is handled separately as `P / n`.

## Structure

```
src/
  emi.js             pure calculation, validation and formatting (no React)
  emi.test.js        Vitest unit tests for the logic
  EmiCalculator.jsx  the component
  EmiCalculator.css  styles
  main.jsx           mounts the component
```

Keeping the maths in `emi.js` separate from the UI makes it easy to test and reuse.

## Tech

React 18, Vite, Vitest. No UI libraries.
