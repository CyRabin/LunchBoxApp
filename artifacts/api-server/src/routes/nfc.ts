import { Router, type IRouter } from "express";
import { store } from "../store/index.js";

const router: IRouter = Router();

router.post("/nfc/tap", (req, res) => {
  const { nfcToken, vendorId } = req.body as { nfcToken?: string; vendorId?: string };

  if (!nfcToken || !vendorId) {
    res.status(400).json({ error: "bad_request", message: "nfcToken and vendorId are required" });
    return;
  }

  const student = store.getStudentByNfcToken(nfcToken);
  if (!student) {
    res.status(404).json({ error: "not_found", message: `No student registered with NFC token ${nfcToken}` });
    return;
  }

  const vendor = store.getVendor(vendorId);
  if (!vendor) {
    res.status(404).json({ error: "not_found", message: `Vendor ${vendorId} not found` });
    return;
  }

  if (vendor.status === "offline") {
    res.status(503).json({ error: "reader_offline", message: `Reader at ${vendor.name} is currently offline` });
    return;
  }

  const availableItems = vendor.items.filter(item => item.available);

  res.json({
    student,
    vendor,
    availableItems,
    timestamp: new Date().toISOString(),
  });
});

export default router;
