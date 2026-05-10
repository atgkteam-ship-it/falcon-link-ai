import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import servicesRouter from "./services";
import agentsRouter from "./agents";
import bookingsRouter from "./bookings";
import reviewsRouter from "./reviews";
import aiRouter from "./ai";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(servicesRouter);
router.use(agentsRouter);
router.use(bookingsRouter);
router.use(reviewsRouter);
router.use(aiRouter);
router.use(dashboardRouter);

export default router;
