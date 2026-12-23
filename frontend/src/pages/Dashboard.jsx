import { useState, useEffect } from "react";
import { analyzeWorkload, saveScenario } from "../services/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import { Sparkles, Save, CheckCircle2, Server } from "lucide-react";

export default function Dashboard() {
  const [form, setForm] = useState({
    users: 100,
    peakRps: 180,
    avgRps: 70,
    storageGb: 100,
    transferGb: 200,
    trafficPattern: "spiky",
    customizationNeeded: true,
    hasDevOpsTeam: false,
  });

  const [result, setResult] = useState(null);
  const [scenarioName, setScenarioName] = useState("");
  const [savedMsg, setSavedMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const res = await analyzeWorkload(form);
      setResult(res.data.data);
    } catch (err) {
      alert("Backend error: Ensure backend is running on port 5000");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleAnalyze();
  }, []);

  const handleSave = async () => {
    if (!scenarioName.trim() || !result) return;
    try {
      await saveScenario({
        name: scenarioName,
        description: `${form.trafficPattern.toUpperCase()} | ${form.peakRps} Peak RPS`,
        workloadInput: form,
        analysisResult: result,
      });
      setSavedMsg("Scenario saved successfully!");
      setScenarioName("");
      setTimeout(() => setSavedMsg(""), 3000);
    } catch (err) {
      alert("Failed to save scenario");
    }
  };
  return (
    <div className="grid-2">
      <div className="card">
        <h2 className="card-title">
          <Server size={20} color="#3b82f6" /> Workload Parameters
        </h2>
        <form onSubmit={handleAnalyze}>
          <div className="form-group">
            <label>Active Monthly Users</label>
            <input
              type="number"
              min="1"
              value={form.users}
              onChange={(e) => setForm({ ...form, users: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>Peak Traffic (Requests / sec)</label>
            <input
              type="number"
              min="1"
              value={form.peakRps}
              onChange={(e) => setForm({ ...form, peakRps: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>Average Traffic (Requests / sec)</label>
            <input
              type="number"
              min="1"
              value={form.avgRps}
              onChange={(e) => setForm({ ...form, avgRps: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>Storage Required (GB)</label>
            <input
              type="number"
              min="0"
              value={form.storageGb}
              onChange={(e) => setForm({ ...form, storageGb: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>Monthly Data Transfer (GB)</label>
            <input
              type="number"
              min="0"
              value={form.transferGb}
              onChange={(e) => setForm({ ...form, transferGb: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>Traffic Pattern</label>
            <select
              value={form.trafficPattern}
              onChange={(e) => setForm({ ...form, trafficPattern: e.target.value })}
            >
              <option value="steady">Steady / Predictable</option>
              <option value="spiky">Spiky / Unpredictable</option>
              <option value="growing">Rapidly Growing</option>
            </select>
          </div>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.customizationNeeded}
              onChange={(e) =>
                setForm({ ...form, customizationNeeded: e.target.checked })
              }
            />
            Custom Backend / OS Control Needed
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.hasDevOpsTeam}
              onChange={(e) =>
                setForm({ ...form, hasDevOpsTeam: e.target.checked })
              }
            />
            Dedicated DevOps / SysAdmin Team
          </label>
          <button type="submit" className="btn" disabled={loading}>
            {loading ? "Calculating..." : "Analyze & Recommend"}
          </button>
        </form>
      </div>
      <div>
        {result && (
          <>
            <div className="grid-4">
              <div className="stat-card">
                <div className="stat-label">Recommended Model</div>
                <div className="stat-value" style={{ color: "#3b82f6" }}>
                  {result.summary.recommendedServiceModel}
                </div>
                <small style={{ color: "#94a3b8" }}>
                  {result.summary.recommendedPricingModel}
                </small>
              </div>
              <div className="stat-card">
                <div className="stat-label">Lowest Monthly Cost</div>
                <div className="stat-value" style={{ color: "#10b981" }}>
                  ₹{result.summary.cheapestMonthlyCost.toLocaleString()}
                </div>
                <small style={{ color: "#94a3b8" }}>
                  {result.summary.cheapestOption}
                </small>
              </div>
              <div className="stat-card">
                <div className="stat-label">Monthly Savings</div>
                <div className="stat-value" style={{ color: "#f59e0b" }}>
                  ₹{result.summary.potentialMonthlySavings.toLocaleString()}
                </div>
                <small style={{ color: "#94a3b8" }}>vs On-Demand IaaS</small>
              </div>
              <div className="stat-card">
                <div className="stat-label">Optimal VM Tier</div>
                <div className="stat-value">
                  {result.breakdown.optimalVMTier.instancesRequired}x{" "}
                  {result.breakdown.optimalVMTier.tierName}
                </div>
                <small style={{ color: "#94a3b8" }}>@ 70% target load</small>
              </div>
            </div>

            <div className="card" style={{ marginBottom: "1.5rem" }}>
              <h3 className="card-title">
                <Sparkles size={20} color="#10b981" /> Why CloudWise Recommends{" "}
                {result.summary.recommendedServiceModel}
              </h3>
              <ul className="reason-list">
                {result.summary.reasons.map((r, idx) => (
                  <li key={idx}>{r}</li>
                ))}
              </ul>
            </div>
            <div className="card" style={{ marginBottom: "1.5rem" }}>
              <h3 className="card-title">Monthly Cost Comparison (5 Models)</h3>
              <div style={{ width: "100%", height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={result.costComparison}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        borderColor: "#334155",
                        color: "#fff",
                      }}
                    />
                    <Bar dataKey="totalMonthlyCost" radius={[6, 6, 0, 0]}>
                      {result.costComparison.map((entry, index) => (
                        <Cell
                          key={index}
                          fill={
                            entry.name === result.summary.cheapestOption
                              ? "#10b981"
                              : "#3b82f6"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <table>
                <thead>
                  <tr>
                    <th>Cloud Option</th>
                    <th>Configuration</th>
                    <th>Compute</th>
                    <th>Storage + Net</th>
                    <th>Total / Month</th>
                  </tr>
                </thead>
                <tbody>
                  {result.costComparison.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.name}</strong>{" "}
                        {item.name === result.summary.cheapestOption && (
                          <span className="badge badge-green">Best Price</span>
                        )}
                      </td>
                      <td>{item.details}</td>
                      <td>₹{item.computeCost.toLocaleString()}</td>
                      <td>₹{item.baseInfraCost.toLocaleString()}</td>
                      <td>
                        <strong>₹{item.totalMonthlyCost.toLocaleString()}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card">
              <h3 className="card-title">
                <Save size={20} color="#3b82f6" /> Save This Scenario
              </h3>
              <div style={{ display: "flex", gap: "0.75rem" }}>
                <input
                  type="text"
                  placeholder="e.g. Diwali Sale Traffic or Startup MVP"
                  value={scenarioName}
                  onChange={(e) => setScenarioName(e.target.value)}
                />
                <button
                  type="button"
                  className="btn"
                  style={{ width: "180px" }}
                  onClick={handleSave}
                >
                  Save Scenario
                </button>
              </div>
              {savedMsg && (
                <p
                  style={{
                    color: "#10b981",
                    marginTop: "0.6rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.4rem",
                  }}
                >
                  <CheckCircle2 size={16} /> {savedMsg}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
