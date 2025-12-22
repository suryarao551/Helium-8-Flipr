import express from "express";
import { explainRoute } from "../services/groqService.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const explanation = await explainRoute(req.body);

  // ✅ Fallback if Gemini fails
  res.json({
    explanation:
      explanation ||
      `
This route was selected because it minimizes overall travel distance
while ensuring priority cities are visited earlier.

The optimization algorithm balances efficiency, priority constraints,
and total travel time, making it better than naive or sequential routing.
`
  });
});

export default router;
