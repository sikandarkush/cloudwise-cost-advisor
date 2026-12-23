require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cloudRoutes = require("./routes/cloudRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    service: "CloudWise API",
    database:
      mongoose.connection.readyState === 1
        ? "MongoDB Connected"
        : "In-Memory Mode",
  });
});

// Main API routes
app.use("/api", cloudRoutes);

// Start server & attempt MongoDB connection
async function startServer() {
  if (process.env.MONGO_URI) {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("✅ Connected to MongoDB Atlas");
    } catch (err) {
      console.warn("⚠️ MongoDB connection failed, running in In-Memory mode:", err.message);
    }
  } else {
    console.log("ℹ️ No MONGO_URI found in .env — running in In-Memory Demo Mode");
  }

  app.listen(PORT, () => {
    console.log(`🚀 CloudWise Backend running on http://localhost:${PORT}`);
  });
}

startServer();
