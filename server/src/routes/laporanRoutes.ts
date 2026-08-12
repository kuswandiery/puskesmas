import { Router } from "express";
import {
  laporanKunjungan,
  laporanDiagnosis,
  laporanObat,
  laporanLaboratorium,
  exportCsv,
} from "../controllers/laporanController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate, authorize("ADMIN", "KEPALA_PUSKESMAS", "APOTEKER"));

router.get("/kunjungan", laporanKunjungan);
router.get("/diagnosis", laporanDiagnosis);
router.get("/obat", laporanObat);
router.get("/laboratorium", laporanLaboratorium);
router.get("/export", exportCsv);

export default router;
