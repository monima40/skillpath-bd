import cors from "cors";
import express from "express";
import { errorHandler, notFound } from "./middleware/errors";
import routes from "./routes";

export function createApp() {
  const app = express();
  const origins = (process.env.CORS_ORIGIN ?? "http://localhost:3000").split(",").map((s) => s.trim()).filter(Boolean);
  app.set("trust proxy", 1);
  app.use(cors({ origin: origins }));
  app.use(express.json({ limit: "50kb" }));
  app.get("/", (_req, res) => res.json({ success: true, data: { name: "SkillPath BD API", docs: "/api/health" } }));
  app.use("/api", routes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
