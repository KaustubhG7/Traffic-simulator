import React, { useEffect, useState } from "react";
import axios from "axios";
import NetworkDisplay from "./components/NetworkDisplay";
import TrafficConfigurator from "./components/TrafficConfigurator";
import LiveChart from "./components/LiveChart";
import { exportToCSV } from "./components/exportUtils";

import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [state, setState] = useState(null);
  const [packetHistory, setPacketHistory] = useState([]);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await axios.get(`${API}/state`);
        setState(res.data);
        setPacketHistory(prev => [
          ...prev.slice(-19), // last 20 points
          res.data.packets.length
        ]);
      } catch (err) {
        console.error("API Error:", err);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleControl = async (action) => {
    await axios.post(`${API}/${action}`);
    if (action === "reset") {
      const res = await axios.get(`${API}/state`);
      setState(res.data);
      setPacketHistory([]);
    }
  };

  if (!state) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <h1 className="title">🚦 Network Traffic Simulator</h1>

      <div className="controls">
  <button onClick={() => handleControl("start")}>▶ Start</button>
  <button onClick={() => handleControl("pause")}>⏸ Pause</button>
  <button onClick={() => handleControl("reset")}>🔄 Reset</button>
  <button onClick={() => exportToCSV(state)}>📤 Export CSV</button>
      </div>

      <p className="time">🕒 Time: {state.simulationTime}</p>

      <div className="stats">
        <div className="panel">
          <h3>📦 Node Stats</h3>
          {Object.entries(state.nodes).map(([id, node]) => (
            <div key={id}>
              <strong>{id}</strong>: {node.packetsGenerated} gen, {node.packetsInQueue.length} queued
            </div>
          ))}
        </div>

        <div className="panel">
          <h3>🔗 Link Stats</h3>
          {state.links.map((link, idx) => (
            <div key={idx}>
              {link.from} → {link.to}: {link.currentLoad}/{link.capacity}
            </div>
          ))}
        </div>
      </div>

      <TrafficConfigurator />

      <div className="chart-container">
        <h3>📈 Live Packets/sec</h3>
        <LiveChart data={packetHistory} />
      </div>

      <div className="graph-container">
        <h3>🌐 Network Visualization</h3>
        <NetworkDisplay
          nodes={state.nodes}
          links={state.links}
          activePaths={Array.isArray(state.activePaths) ? state.activePaths : []}
        />
      </div>
    </div>
  );
}

export default App;
