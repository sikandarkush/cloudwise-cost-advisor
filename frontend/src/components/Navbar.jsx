import { NavLink } from "react-router-dom";
import { Cloud, Calculator, Activity, FolderGit2, BookOpen } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="brand">
        <Cloud size={26} />
        <span>CloudWise</span>
      </div>
      <div className="nav-links">
        <NavLink to="/" className="nav-link">
          <Calculator size={18} /> Advisor & Cost
        </NavLink>
        <NavLink to="/simulator" className="nav-link">
          <Activity size={18} /> 24h Simulator
        </NavLink>
        <NavLink to="/scenarios" className="nav-link">
          <FolderGit2 size={18} /> Saved & Compare
        </NavLink>
        <NavLink to="/rules" className="nav-link">
          <BookOpen size={18} /> How We Decide
        </NavLink>
      </div>
    </nav>
  );
}
