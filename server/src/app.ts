import cors from "cors";
import express from "express";
import { apiV1Router } from "./routes/api/v1/index.js";

export function createApp() {
  const app = express();

  const corsOrigin = process.env.CORS_ORIGIN ?? "http://localhost:3000";
  app.use(
    cors({
      origin: corsOrigin,
      credentials: true,
    }),
  );
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.json({ message: "Express Server is running!" });
  });

  app.use("/api/v1", apiV1Router);

  return app;
}