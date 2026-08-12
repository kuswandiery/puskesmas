import { Router } from "express";
import { create, getByKunjungan, rekamMedisPasien } from "../controllers/pemeriksaanController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/rekam-medis/:pasienId", authorize("ADMIN", "DOKTER", "PERAWAT", "KEPALA_PUSKESMAS"), rekamMedisPasien);
router.get("/kunjungan/:kunjunganId", authorize("ADMIN", "DOKTER", "PERAWAT"), getByKunjungan);
router.post("/", authorize("ADMIN", "DOKTER", "PERAWAT"), create);

export default router;
