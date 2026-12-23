import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Simulator from "./pages/Simulator";
import Scenarios from "./pages/Scenarios";
import HowWeDecide from "./pages/HowWeDecide";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/simulator" element={<Simulator />} />
          <Route path="/scenarios" element={<Scenarios />} />
          <Route path="/rules" element={<HowWeDecide />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
