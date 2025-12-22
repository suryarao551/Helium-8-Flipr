
import "dotenv/config";

import express from "express";
import cors from "cors";
import optimizeRoute from "./routes/optimize.js";
import aiDataRoute from "./routes/aiData.js";
import explainRoute from "./routes/explain.js";






const app = express();


app.use(cors());
app.use(express.json());
app.use("/api/ai", aiDataRoute);
app.use("/api/explain", explainRoute);

app.use("/api/optimize", optimizeRoute);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
