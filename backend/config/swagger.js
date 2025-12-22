const swaggerJSDoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Smart Multi-City Route Optimization API",
      version: "1.0.0",
      description: "Backend API for AI-based route optimization system",
    },
    servers: [
      {
        url: "http://localhost:3000",
      },
    ],
  },
  apis: ["./server.js"],
};

module.exports = swaggerJSDoc(options);
