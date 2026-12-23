import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export const fetchConfig = () => API.get("/config");
export const analyzeWorkload = (data) => API.post("/analyze", data);
export const simulateScaling = (data) => API.post("/simulate", data);
export const getScenarios = () => API.get("/scenarios");
export const saveScenario = (data) => API.post("/scenarios", data);
export const deleteScenario = (id) => API.delete(`/scenarios/${id}`);

export default API;
