import cors from "cors";
import express from "express";
import { config } from "./config.js";
export const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: "100kb" }));
// Register the application's API routes here.
app.get("/api/health", (_request, response) => {
    response.json({ status: "ok", service: "PassSec API" });
});
app.use((_request, response) => {
    response.status(404).json({ message: "Route not found" });
});
//# sourceMappingURL=app.js.map