import { BookOpen } from "lucide-react";

export default function HowWeDecide() {
  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <div className="card">
        <h2 className="card-title"><BookOpen size={20} color="#3b82f6" /> CloudWise Rate Card & Rules</h2>
        <table>
          <thead><tr><th>Resource</th><th>Specification</th><th>Rate / Value</th></tr></thead>
          <tbody>
            <tr><td>Small VM</td><td>100 req/s raw (70 req/s @ 70%)</td><td>?4 / hour</td></tr>
            <tr><td>Medium VM</td><td>200 req/s raw (140 req/s @ 70%)</td><td>?8 / hour</td></tr>
            <tr><td>Large VM</td><td>400 req/s raw (280 req/s @ 70%)</td><td>?16 / hour</td></tr>
            <tr><td>Reserved IaaS</td><td>1-Year Commitment</td><td>40% OFF Compute</td></tr>
            <tr><td>PaaS Unit</td><td>Managed App Runtime (150 req/s)</td><td>?6 / hour</td></tr>
            <tr><td>SaaS License</td><td>Per Active User</td><td>?150 / user / month</td></tr>
            <tr><td>Storage & Transfer</td><td>720 hours/month</td><td>?2/GB-mo | ?5/GB transfer</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
