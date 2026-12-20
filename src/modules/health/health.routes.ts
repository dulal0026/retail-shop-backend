import { Router } from "express";

import {
  getHealth,
  getDatabaseHealth,
} from "./health.controller.js";

export const healthRouter = Router();

healthRouter.get("/", getHealth);

healthRouter.get(
  "/database",
  getDatabaseHealth
);