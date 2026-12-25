require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cloudRoutes = require("./routes/cloudRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Hackathon required /health endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    roll_no: "250320153",
    problem: "Problem 2: CloudWise",
    commit: process.env.RENDER_GIT_COMMIT || "1f58d19",
    service: "CloudWise API",
    database:
      mongoose.connection.readyState === 1
        ? "MongoDB Connected"
        : "In-Memory Mode",
  });
});

app.use("/api", cloudRoutes);

async function startServer() {
  if (process.env.MONGO_URI) {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("Connected to MongoDB Atlas");
    } catch (err) {
      console.warn("MongoDB connection failed, running in In-Memory mode:", err.message);
    }
  }
  app.listen(PORT, () => {
    console.log("CloudWise Backend running on port " + PORT);
  });
}

startServer();
