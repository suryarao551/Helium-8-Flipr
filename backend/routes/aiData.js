import express from "express";
import fs from "fs";
import path from "path";

const router = express.Router();

const AI_ENGINE_PATH = path.resolve(process.cwd(), "../ai-engine");

/**
 * @swagger
 * /api/ai/cities:
 *   get:
 *     summary: Get list of supported cities with coordinates
 *     description: Reads city latitude and longitude data from the AI engine dataset
 *     tags:
 *       - AI Data
 *     responses:
 *       200:
 *         description: List of cities with latitude and longitude
 *       500:
 *         description: Failed to read city data
 */
router.get("/cities", (req, res) => {
  try {
    const raw = fs.readFileSync(
      path.join(AI_ENGINE_PATH, "LAT_LON_CITIES.json"),
      "utf-8"
    );

    const cities = JSON.parse(raw);

    res.json(
      cities.map((c) => ({
        name: c.Name,
        lat: c.Latitude,
        lng: c.Longitude
      }))
    );
  } catch (e) {
    res.status(500).json({ error: "Failed to read LAT_LON_CITIES.json" });
  }
});

export default router;
