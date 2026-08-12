import { Router } from "express";
import { list, getById, create, remove } from "../controllers/kunjunganController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", authorize("ADMIN", "PETUGAS", "DOKTER", "PERAWAT", "KEPALA_PUSKESMAS"), list);
router.get("/:id", authorize("ADMIN", "PETUGAS", "DOKTER", "PERAWAT", "KEPALA_PUSKESMAS"), getById);
router.post("/", authorize("ADMIN", "PETUGAS"), create);
router.delete("/:id", authorize("ADMIN", "PETUGAS"), remove);

export default router;
