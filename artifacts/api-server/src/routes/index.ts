import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import vendorsRouter from "./vendors.js";
import studentsRouter from "./students.js";
import nfcRouter from "./nfc.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(vendorsRouter);
router.use(studentsRouter);
router.use(nfcRouter);

export default router;
