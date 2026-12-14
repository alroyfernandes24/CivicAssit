import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import serviceRoutes from "./routes/serviceRoutes";

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const allowedOrigin = process.env.FRONTEND_URL;
app.use(
  cors({
    origin: allowedOrigin ? allowedOrigin.split(",").map((o) => o.trim()) : "*",
  })
);
app.use(express.json());

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", service: "CivicAssist API" });
});

app.use("/api", serviceRoutes);

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`CivicAssist backend listening on port ${PORT}`);
});
