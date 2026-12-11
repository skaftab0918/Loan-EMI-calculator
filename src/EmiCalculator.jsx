import { useMemo, useState } from "react";
import { calculateEmi, validate, formatINR } from "./emi.js";

const FIELDS = [
  { name: "amount", label: "Loan amount", prefix: "₹", step: "1000", placeholder: "e.g. 500000" },
  { name: "rate", label: "Interest rate", suffix: "% p.a.", step: "0.05", placeholder: "e.g. 8.5" },
];

export default function EmiCalculator() {
  const [values, setValues] = useState({ amount: "500000", rate: "8.5", tenure: "5", tenureUnit: "years" });
  const [touched, setTouched] = useState({});

  const errors = useMemo(() => validate(values), [values]);
  const isValid = Object.keys(errors).length === 0;

  const result = useMemo(() => {
    if (!isValid) return null;
    const months = Number(values.tenure) * (values.tenureUnit === "years" ? 12 : 1);
    return { ...calculateEmi(Number(values.amount), Number(values.rate), months), months };
  }, [values, isValid]);

  const update = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
  };
  const touch = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));
  // Show an error only after the user has left the field, so they aren't scolded mid-typing.
  const errorFor = (name) => (touched[name] ? errors[name] : undefined);

  const principalShare = result ? (Number(values.amount) / result.totalPayment) * 100 : 0;

  return (
    <section className="emi" aria-labelledby="emi-title">
      <h1 id="emi-title">Loan EMI calculator</h1>

      <form className="emi-form" noValidate onSubmit={(e) => e.preventDefault()}>
        {FIELDS.map((f) => (
          <Field key={f.name} {...f} value={values[f.name]} error={errorFor(f.name)} onChange={update} onBlur={touch} />
        ))}

        <Field
          name="tenure"
          label="Tenure"
          step="1"
          placeholder={values.tenureUnit === "years" ? "e.g. 5" : "e.g. 60"}
          value={values.tenure}
          error={errorFor("tenure")}
          onChange={update}
          onBlur={touch}
          addon={
            <select name="tenureUnit" aria-label="Tenure unit" value={values.tenureUnit} onChange={update}>
              <option value="years">years</option>
              <option value="months">months</option>
            </select>
          }
        />
      </form>

      <div className="emi-result" aria-live="polite">
        {result ? (
          <>
            <p className="emi-label">Monthly EMI</p>
            <p className="emi-value">{formatINR(result.emi, 2)}</p>

            <div className="emi-bar" role="img"
              aria-label={`Principal is ${principalShare.toFixed(0)}% and interest is ${(100 - principalShare).toFixed(0)}% of the total paid`}>
              <span className="emi-bar-principal" style={{ width: `${principalShare}%` }} />
            </div>

            <dl className="emi-breakdown">
              <div><dt><i className="dot dot-principal" />Principal</dt><dd>{formatINR(Number(values.amount))}</dd></div>
              <div><dt><i className="dot dot-interest" />Total interest</dt><dd>{formatINR(result.totalInterest)}</dd></div>
              <div className="emi-total"><dt>Total payable over {result.months} months</dt><dd>{formatINR(result.totalPayment)}</dd></div>
            </dl>
          </>
        ) : (
          <p className="emi-empty">Fix the highlighted fields to see your EMI.</p>
        )}
      </div>
    </section>
  );
}

function Field({ name, label, prefix, suffix, addon, error, ...inputProps }) {
  const errorId = `${name}-error`;
  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <label htmlFor={name}>{label}</label>
      <div className="field-control">
        {prefix && <span className="affix">{prefix}</span>}
        <input
          id={name}
          name={name}
          type="number"
          inputMode="decimal"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
        {suffix && <span className="affix">{suffix}</span>}
        {addon}
      </div>
      {error && <p id={errorId} className="field-error">{error}</p>}
    </div>
  );
}
