import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import skusRouter from "./skus";
import forecastsRouter from "./forecasts";
import customersRouter from "./customers";
import segmentsRouter from "./segments";
import churnRouter from "./churn";
import inventoryRouter from "./inventory";
import mlopsRouter from "./mlops";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(skusRouter);
router.use(forecastsRouter);
router.use(customersRouter);
router.use(segmentsRouter);
router.use(churnRouter);
router.use(inventoryRouter);
router.use(mlopsRouter);

export default router;
