import { useState, useEffect } from "react";
import { getScenarios, deleteScenario } from "../services/api";
import { Trash2, GitCompare } from "lucide-react";

export default function Scenarios() {
  const [scenarios, setScenarios] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);

  const loadData = async () => {
    try {
      const res = await getScenarios();
      const list = res.data.data || [];
      setScenarios(list);
      if (list.length >= 2) {
        setSelectedIds([list[0]._id, list[1]._id]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (id) => {
    await deleteScenario(id);
    setSelectedIds(selectedIds.filter((item) => item !== id));
    loadData();
  };

  const toggleSelect = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else if (selectedIds.length < 2) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds([selectedIds[1], id]);
    }
  };

  const compared = scenarios.filter((s) => selectedIds.includes(s._id));
  const first = compared[0];
  const second = compared[1];

  return (
    <div>
      {first && second && (
        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <h2 className="card-title">
            <GitCompare size={20} color="#10b981" /> Side-by-Side Scenario
            Comparison
          </h2>
          <table>
            <thead>
              <tr>
                <th>Metric</th>
                <th>{first.name}</th>
                <th>{second.name}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Users / Peak RPS</td>
                <td>
                  {first.workloadInput.users} users /{" "}
                  {first.workloadInput.peakRps} RPS
                </td>
                <td>
                  {second.workloadInput.users} users /{" "}
                  {second.workloadInput.peakRps} RPS
                </td>
              </tr>
              <tr>
                <td>Traffic Pattern</td>
                <td>{first.workloadInput.trafficPattern}</td>
                <td>{second.workloadInput.trafficPattern}</td>
              </tr>
              <tr>
                <td>Recommended Model</td>
                <td>
                  <span className="badge">
                    {first.analysisResult.summary.recommendedServiceModel}
                  </span>
                </td>
                <td>
                  <span className="badge">
                    {second.analysisResult.summary.recommendedServiceModel}
                  </span>
                </td>
              </tr>
              <tr>
                <td>Cheapest Option</td>
                <td>{first.analysisResult.summary.cheapestOption}</td>
                <td>{second.analysisResult.summary.cheapestOption}</td>
              </tr>
              <tr>
                <td>Best Monthly Cost</td>
                <td>
                  <strong>
                    ₹
                    {first.analysisResult.summary.cheapestMonthlyCost.toLocaleString()}
                  </strong>
                </td>
                <td>
                  <strong>
                    ₹
                    {second.analysisResult.summary.cheapestMonthlyCost.toLocaleString()}
                  </strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <div className="card">
        <h2 className="card-title">
          Saved Scenarios (Select any 2 checkboxes to compare)
        </h2>
        <table>
          <thead>
            <tr>
              <th>Compare</th>
              <th>Scenario Name</th>
              <th>Workload</th>
              <th>Recommendation</th>
              <th>Best Monthly Cost</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {scenarios.map((sc) => (
              <tr key={sc._id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(sc._id)}
                    onChange={() => toggleSelect(sc._id)}
                  />
                </td>
                <td>
                  <strong>{sc.name}</strong>
                  <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
                    {sc.description}
                  </div>
                </td>
                <td>
                  {sc.workloadInput?.users} users | {sc.workloadInput?.peakRps}{" "}
                  RPS
                </td>
                <td>
                  <span className="badge">
                    {sc.analysisResult?.summary?.recommendedServiceModel}
                  </span>
                </td>
                <td>
                  ₹
                  {sc.analysisResult?.summary?.cheapestMonthlyCost?.toLocaleString()}
                </td>
                <td>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleDelete(sc._id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
