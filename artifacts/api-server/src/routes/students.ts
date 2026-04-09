import { Router, type IRouter } from "express";
import { store } from "../store/index.js";

const router: IRouter = Router();

router.get("/students", (_req, res) => {
  res.json(store.getStudents());
});

router.post("/students", (req, res) => {
  const { studentName, grade, studentId, nfcToken } = req.body as {
    studentName?: string;
    grade?: string;
    studentId?: string;
    nfcToken?: string;
  };

  if (!studentName || !grade || !studentId || !nfcToken) {
    res.status(400).json({ error: "bad_request", message: "studentName, grade, studentId, and nfcToken are required" });
    return;
  }

  if (store.nfcTokenExists(nfcToken)) {
    res.status(409).json({ error: "conflict", message: `NFC token ${nfcToken} is already registered` });
    return;
  }

  const card = store.createStudent({ studentName, grade, studentId, nfcToken });
  res.status(201).json(card);
});

router.get("/students/nfc/:nfcToken", (req, res) => {
  const { nfcToken } = req.params;
  const card = store.getStudentByNfcToken(nfcToken);
  if (!card) {
    res.status(404).json({ error: "not_found", message: `No student registered with NFC token ${nfcToken}` });
    return;
  }
  res.json(card);
});

export default router;
