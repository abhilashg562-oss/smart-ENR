import express from "express";
import cors from "cors";
import r from "./routes";

export default () => {
  const app = express();
  app.use(cors({ origin: process.env.FRONTEND_URL || "*", credentials: true }));
  app.use(express.json());
  app.use("/", r);
  app.use((_req, res) => res.status(404).json({ message: "Not found" }));
  return app;
};
