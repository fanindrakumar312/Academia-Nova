import { Router, type IRouter } from "express";
import healthRouter from "./health";
import studentsRouter from "./students";
import learningPathsRouter from "./learning-paths";
import sessionsRouter from "./sessions";
import quizzesRouter from "./quizzes";
import analyticsRouter from "./analytics";
import coursesRouter from "./courses";
import progressRouter from "./progress";
import conceptsRouter from "./concepts";

const router: IRouter = Router();

router.use(healthRouter);
router.use(studentsRouter);
router.use(learningPathsRouter);
router.use(sessionsRouter);
router.use(quizzesRouter);
router.use(analyticsRouter);
router.use(coursesRouter);
router.use(progressRouter);
router.use(conceptsRouter);

export default router;
