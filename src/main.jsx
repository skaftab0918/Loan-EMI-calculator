import React from "react";
import ReactDOM from "react-dom/client";
import EmiCalculator from "./EmiCalculator.jsx";
import "./EmiCalculator.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <main className="page">
      <EmiCalculator />
    </main>
  </React.StrictMode>
);
