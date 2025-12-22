import "dotenv/config";

import express from "express";
import cors from "cors";
import swaggerUI from "swagger-ui-express";
import swaggerJSDoc from "swagger-jsdoc";

import optimizeRoute from "./routes/optimize.js";
import aiDataRoute from "./routes/aiData.js";
import explainRoute from "./routes/explain.js";

const app = express();

app.use(cors());
app.use(express.json());

// =======================
// Swagger configuration
// =======================
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Smart Multi-City Route Optimization API",
      version: "1.0.0",
      description: "Backend API for AI-powered route optimization system",
    },
    servers: [
      {
        url: "http://localhost:5000",
      },
    ],
  },
  apis: ["./server.js", "./routes/*.js"],
};

const swaggerSpec = swaggerJSDoc(swaggerOptions);

// =======================
// Routes
// =======================
app.use("/api/ai", aiDataRoute);
app.use("/api/optimize", optimizeRoute);
app.use("/api/explain", explainRoute);

// Swagger UI
app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(swaggerSpec));

// =======================
// Server start
// =======================
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
  console.log(`📘 Swagger UI available at http://localhost:${PORT}/api-docs`);
});
