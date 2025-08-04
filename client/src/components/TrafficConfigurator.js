import React, { useState } from "react";
import axios from "axios";
import "./TrafficConfigurator.css";

export default function TrafficConfigurator() {
  const [rates, setRates] = useState({ A: 2, B: 1, C: 1 });

  const updateRate = (node, value) => {
    setRates((prev) => ({ ...prev, [node]: parseInt(value || "0", 10) }));
  };

  const submitRates = async () => {
    await axios.post("http://localhost:5000/api/set-traffic", rates);
    alert("✅ Traffic rates updated!");
  };

  return (
    <div className="traffic-config">
      <h3>⚙️ Configure Traffic Rates</h3>
      <div className="inputs">
        {Object.keys(rates).map((node) => (
          <label key={node}>
            {node}:
            <input
              type="number"
              value={rates[node]}
              min="0"
              onChange={(e) => updateRate(node, e.target.value)}
            />
          </label>
        ))}
      </div>
      <button onClick={submitRates}>💾 Save Rates</button>
    </div>
  );
}
