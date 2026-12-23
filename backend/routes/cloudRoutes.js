const express = require("express");
const router = express.Router();
const cloudController = require("../controllers/cloudController");

router.get("/config", cloudController.getConfig);
router.post("/analyze", cloudController.analyze);
router.post("/simulate", cloudController.simulate);
router.get("/scenarios", cloudController.getScenarios);
router.post("/scenarios", cloudController.saveScenario);
router.delete("/scenarios/:id", cloudController.deleteScenario);

module.exports = router;
