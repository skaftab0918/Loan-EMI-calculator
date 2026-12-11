import { describe, it, expect } from "vitest";
import { calculateEmi, validate } from "./emi.js";

describe("calculateEmi", () => {
  it("matches the standard formula for ₹10L at 10% over 20 years", () => {
    const { emi, totalInterest } = calculateEmi(1000000, 10, 240);
    expect(emi).toBeCloseTo(9650.22, 2);
    expect(totalInterest).toBeCloseTo(emi * 240 - 1000000, 6);
    expect(Math.round(totalInterest)).toBe(1316052);
  });

  it("handles a 0% loan without dividing by zero", () => {
    const { emi, totalInterest } = calculateEmi(120000, 0, 12);
    expect(emi).toBe(10000);
    expect(totalInterest).toBe(0);
  });
});

describe("validate", () => {
  const ok = { amount: "500000", rate: "8.5", tenure: "5", tenureUnit: "years" };

  it("accepts valid input", () => expect(validate(ok)).toEqual({}));
  it("flags empty fields", () =>
    expect(Object.keys(validate({ ...ok, amount: "", rate: " " }))).toEqual(["amount", "rate"]));
  it("flags out-of-range values", () => {
    expect(validate({ ...ok, rate: "60" }).rate).toBeDefined();
    expect(validate({ ...ok, tenure: "31" }).tenure).toBeDefined();
    expect(validate({ ...ok, amount: "-5" }).amount).toBeDefined();
  });
  it("rejects fractional tenure", () =>
    expect(validate({ ...ok, tenure: "2.5" }).tenure).toMatch(/whole number/));
  it("checks tenure limits by unit", () =>
    expect(validate({ ...ok, tenure: "120", tenureUnit: "months" })).toEqual({}));
});
