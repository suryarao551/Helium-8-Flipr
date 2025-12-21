import express from "express";
import { runOptimizer } from "../services/pythonBridge.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { startCity, targets, algorithm } = req.body;

  if (!startCity || !Array.isArray(targets) || targets.length === 0) {
    return res.status(400).json({ error: "Invalid input" });
  }

  try {
    const result = await runOptimizer({ startCity, targets, algorithm });
    res.json({
      route: result.final_route,
      totalTime: result.final_cost
    });
  } catch (e) {
    res.status(500).json({ error: e.toString() });
  }
});

export default router;
