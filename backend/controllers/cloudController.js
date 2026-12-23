const mongoose = require("mongoose");
const Scenario = require("../models/Scenario");
const { analyzeWorkload } = require("../services/calculatorService");
const {
  simulate24HourScaling,
  DEFAULT_HOURLY_TRAFFIC,
} = require("../services/simulatorService");
const CONFIG = require("../config/config");

// In-memory fallback store if MongoDB is not connected
let memoryScenarios = [
  {
    _id: "demo-1",
    name: "E-Commerce Flash Sale",
    description: "High evening traffic spikes with DevOps support",
    workloadInput: {
      users: 500,
      peakRps: 380,
      avgRps: 120,
      storageGb: 250,
      transferGb: 800,
      trafficPattern: "spiky",
      customizationNeeded: true,
      hasDevOpsTeam: true,
    },
    analysisResult: analyzeWorkload({
      users: 500,
      peakRps: 380,
      avgRps: 120,
      storageGb: 250,
      transferGb: 800,
      trafficPattern: "spiky",
      customizationNeeded: true,
      hasDevOpsTeam: true,
    }),
    createdAt: new Date().toISOString(),
  },
  {
    _id: "demo-2",
    name: "College ERP Portal",
    description: "Steady daily usage, no dedicated DevOps team",
    workloadInput: {
      users: 120,
      peakRps: 90,
      avgRps: 65,
      storageGb: 100,
      transferGb: 150,
      trafficPattern: "steady",
      customizationNeeded: true,
      hasDevOpsTeam: false,
    },
    analysisResult: analyzeWorkload({
      users: 120,
      peakRps: 90,
      avgRps: 65,
      storageGb: 100,
      transferGb: 150,
      trafficPattern: "steady",
      customizationNeeded: true,
      hasDevOpsTeam: false,
    }),
    createdAt: new Date().toISOString(),
  },
];

const isDbConnected = () => mongoose.connection.readyState === 1;

// POST /api/analyze - Calculate costs & recommendation
exports.analyze = (req, res) => {
  try {
    const result = analyzeWorkload(req.body);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// POST /api/simulate - Run 24-hour elasticity simulation
exports.simulate = (req, res) => {
  try {
    const result = simulate24HourScaling(req.body);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET /api/config - Expose rate card & rules for frontend
exports.getConfig = (req, res) => {
  res.json({
    success: true,
    data: {
      config: CONFIG,
      defaultHourlyTraffic: DEFAULT_HOURLY_TRAFFIC,
    },
  });
};

// POST /api/scenarios - Save scenario
exports.saveScenario = async (req, res) => {
  try {
    const { name, description, workloadInput, analysisResult, simulationResult } =
      req.body;

    if (!name || !analysisResult) {
      return res
        .status(400)
        .json({ success: false, message: "Name and analysisResult required" });
    }

    if (isDbConnected()) {
      const saved = await Scenario.create({
        name,
        description,
        workloadInput,
        analysisResult,
        simulationResult,
      });
      return res.status(201).json({ success: true, data: saved });
    }

    // Fallback to memory store
    const newScenario = {
      _id: `mem-${Date.now()}`,
      name,
      description: description || "",
      workloadInput,
      analysisResult,
      simulationResult: simulationResult || null,
      createdAt: new Date().toISOString(),
    };
    memoryScenarios.unshift(newScenario);
    res.status(201).json({ success: true, data: newScenario });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/scenarios - Fetch all saved scenarios
exports.getScenarios = async (req, res) => {
  try {
    if (isDbConnected()) {
      const scenarios = await Scenario.find().sort({ createdAt: -1 });
      return res.json({ success: true, data: scenarios });
    }
    res.json({ success: true, data: memoryScenarios });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/scenarios/:id - Delete a scenario
exports.deleteScenario = async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      await Scenario.findByIdAndDelete(id);
      return res.json({ success: true, message: "Scenario deleted" });
    }
    memoryScenarios = memoryScenarios.filter((s) => s._id !== id);
    res.json({ success: true, message: "Scenario deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
