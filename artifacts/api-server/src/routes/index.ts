import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import leavesRouter from "./leaves";
import balancesRouter from "./balances";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(leavesRouter);
router.use(balancesRouter);
router.use(dashboardRouter);

export default router;
