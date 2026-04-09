import { Router, type IRouter } from "express";
import { store } from "../store/index.js";

const router: IRouter = Router();

router.get("/vendors", (_req, res) => {
  res.json(store.getVendors());
});

export default router;
