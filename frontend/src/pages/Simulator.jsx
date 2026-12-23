import { useState, useEffect } from "react";
import { simulateScaling } from "../services/api";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { Activity } from "lucide-react";

const PRESETS = {
  ecommerce: [40,30,25,20,25,45,80,140,210,260,290,310,340,320,280,270,290,330,380,410,360,250,150,80],
  saas_office: [15,10,10,10,15,30,90,180,240,250,245,230,200,235,240,220,180,110,60,40,30,25,20,15],
  flash_spike: [30,30,30,30,30,40,50,60,450,480,120,70,60,60,70,80,90,500,460,140,80,50,40,30],
};

export default function Simulator() {
  const [vmTierKey, setVmTierKey] = useState("MEDIUM");
  const [preset, setPreset] = useState("ecommerce");
  const [simData, setSimData] = useState(null);

  useEffect(() => {
    simulateScaling({ vmTierKey, hourlyTraffic: PRESETS[preset] })
      .then((res) => setSimData(res.data.data))
      .catch((err) => console.error(err));
  }, [vmTierKey, preset]);

  return (
    <div>
      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h2 className="card-title"><Activity size={20} color="#3b82f6" /> 24-Hour Elasticity & Auto-Scaling Simulator</h2>
            <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>Models 70% target utilisation threshold and 1-hour VM scale-up delay.</p>
          </div>
          <div style={{ display: "flex", gap: "1rem" }}>
            <select value={preset} onChange={(e) => setPreset(e.target.value)}>
              <option value="ecommerce">E-Commerce Daily Wave</option>
              <option value="saas_office">B2B SaaS (9 AM - 6 PM)</option>
              <option value="flash_spike">Flash Sale Sudden Spikes</option>
            </select>
            <select value={vmTierKey} onChange={(e) => setVmTierKey(e.target.value)}>
              <option value="SMALL">Small (100 RPS | ?4/hr)</option>
              <option value="MEDIUM">Medium (200 RPS | ?8/hr)</option>
              <option value="LARGE">Large (400 RPS | ?16/hr)</option>
            </select>
          </div>
        </div>
      </div>

      {simData && (
        <>
          <div className="grid-4">
            <div className="stat-card"><div className="stat-label">Static Peak Cost (24h)</div><div className="stat-value">?{simData.summary.staticTotal24hCost}</div></div>
            <div className="stat-card"><div className="stat-label">Auto-Scaled Cost (24h)</div><div className="stat-value" style={{ color: "#10b981" }}>?{simData.summary.autoScaleTotal24hCost}</div></div>
            <div className="stat-card"><div className="stat-label">30-Day Savings</div><div className="stat-value" style={{ color: "#3b82f6" }}>?{simData.summary.monthlyProjectedSavings.toLocaleString()}</div></div>
            <div className="stat-card"><div className="stat-label">SLA Breach Hours</div><div className="stat-value" style={{ color: simData.summary.slaBreachHours > 0 ? "#ef4444" : "#10b981" }}>{simData.summary.slaBreachHours} hrs</div></div>
          </div>

          <div className="card">
            <h3 className="card-title">Hourly Traffic (RPS) vs Active Auto-Scaled VMs</h3>
            <div style={{ width: "100%", height: 300 }}>
              <ResponsiveContainer>
                <LineChart data={simData.timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="hour" stroke="#94a3b8" fontSize={12} />
                  <YAxis yAxisId="left" stroke="#3b82f6" fontSize={12} />
                  <YAxis yAxisId="right" orientation="right" stroke="#10b981" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: "#1e293b", borderColor: "#334155", color: "#fff" }} />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="rps" name="Traffic (RPS)" stroke="#3b82f6" strokeWidth={2} />
                  <Line yAxisId="right" type="stepAfter" dataKey="autoInstances" name="Active Auto VMs" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
