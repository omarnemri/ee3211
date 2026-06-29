import { Router, type IRouter } from "express";
import healthRouter from "./health";
import projectsRouter from "./projects";
import scenesRouter from "./scenes";
import generationsRouter from "./generations";
import materialsRouter from "./materials";

const router: IRouter = Router();

router.use(healthRouter);
router.use(projectsRouter);
router.use(scenesRouter);
router.use(generationsRouter);
router.use(materialsRouter);

export default router;
