import { Router, type IRouter, type ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import healthRouter from "./health";
import pharmaciesRouter from "./pharmacies";
import medicinesRouter from "./medicines";
import inventoryRouter from "./inventory";
import authRouter from "./auth";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(medicinesRouter);
router.use(pharmaciesRouter);
router.use(inventoryRouter);
router.use(authRouter);
router.use(aiRouter);

const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({ error: "Validation failed", issues: err.issues });
    return;
  }
  req.log.error({ err }, "Unhandled error");
  res.status(500).json({ error: "Internal server error" });
};

router.use(errorHandler);

export default router;
