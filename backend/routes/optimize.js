import express from "express";
import { runOptimizer } from "../services/pythonBridge.js";

const router = express.Router();

/**
 * @swagger
 * /api/optimize:
 *   post:
 *     summary: Optimize multi-city delivery route
 *     description: >
 *       Sends route constraints to the Python AI engine and returns
 *       the optimized city visitation order and total travel cost.
 *     tags:
 *       - Route Optimization
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - startCity
 *               - targets
 *             properties:
 *               startCity:
 *                 type: string
 *               targets:
 *                 type: array
 *                 items:
 *                   type: string
 *               priority:
 *                 type: array
 *                 items:
 *                   type: string
 *               algorithm:
 *                 type: string
 *                 description: Optional algorithm selector (e.g. ACO, GA, SA)
 *     responses:
 *       200:
 *         description: Optimized route result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 route:
 *                   type: array
 *                   items:
 *                     type: string
 *                 totalTime:
 *                   type: number
 *       400:
 *         description: Invalid input
 *       500:
 *         description: Optimization failure
 */
router.post("/", async (req, res) => {
  let { startCity, targets, priority = [], algorithm } = req.body;

  // ----------------------------
  // Basic validation
  // ----------------------------
  if (!startCity || !Array.isArray(targets) || targets.length === 0) {
    return res.status(400).json({ error: "Invalid input" });
  }

  // ----------------------------
  // Sanitize inputs
  // ----------------------------

  // remove startCity if mistakenly present in targets
  targets = targets.filter(c => c !== startCity);

  // ensure priority is array
  if (!Array.isArray(priority)) priority = [];

  // priority must be subset of targets
  priority = priority.filter(c => targets.includes(c));

  // remove duplicates (safety)
  targets = [...new Set(targets)];
  priority = [...new Set(priority)];

  try {
    // ----------------------------
    // Call Python optimizer
    // ----------------------------
    const result = await runOptimizer({
      startCity,
      targets,
      priority,
      algorithm
    });

    // ----------------------------
    // Send response to frontend
    // ----------------------------
    res.json({
      route: result.final_route,
      totalTime: result.final_cost
    });

  } catch (e) {
    console.error("Optimizer error:", e);
    res.status(500).json({ error: e.toString() });
  }
});

export default router;
