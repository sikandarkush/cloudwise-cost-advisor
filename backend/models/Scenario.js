const mongoose = require("mongoose");

const scenarioSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    workloadInput: {
      users: Number,
      peakRps: Number,
      avgRps: Number,
      storageGb: Number,
      transferGb: Number,
      trafficPattern: String,
      customizationNeeded: Boolean,
      hasDevOpsTeam: Boolean,
    },
    analysisResult: {
      type: Object,
      required: true,
    },
    simulationResult: {
      type: Object,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Scenario", scenarioSchema);
