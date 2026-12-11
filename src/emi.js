// Pure calculation + validation logic, kept separate from the UI so it can be unit-tested.

export const LIMITS = {
  amount: { min: 1000, max: 100000000 },   // ₹1,000 – ₹10 crore
  rate: { min: 0, max: 50 },               // % per annum
  years: { min: 1, max: 30 },
  months: { min: 1, max: 360 },
};

/**
 * EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
 * P = principal, r = monthly rate (annual % / 12 / 100), n = tenure in months.
 * A 0% loan is just principal spread evenly over n months.
 */
export function calculateEmi(principal, annualRatePercent, months) {
  const r = annualRatePercent / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

const isBlank = (v) => String(v).trim() === "";

/** Returns an object of field -> error message. Empty object means valid. */
export function validate({ amount, rate, tenure, tenureUnit }) {
  const errors = {};
  const check = (field, raw, { min, max }, label, format = (n) => n) => {
    if (isBlank(raw)) return (errors[field] = `Enter the ${label}.`);
    const n = Number(raw);
    if (!Number.isFinite(n)) return (errors[field] = `${cap(label)} must be a number.`);
    if (n < min || n > max)
      errors[field] = `${cap(label)} must be between ${format(min)} and ${format(max)}.`;
  };

  check("amount", amount, LIMITS.amount, "loan amount", formatINR);
  check("rate", rate, LIMITS.rate, "interest rate", (n) => `${n}%`);
  check("tenure", tenure, LIMITS[tenureUnit], `tenure in ${tenureUnit}`);
  if (!errors.tenure && !Number.isInteger(Number(tenure)))
    errors.tenure = `Tenure must be a whole number of ${tenureUnit}.`;

  return errors;
}

const cap = (s) => s[0].toUpperCase() + s.slice(1);

export const formatINR = (n, digits = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
