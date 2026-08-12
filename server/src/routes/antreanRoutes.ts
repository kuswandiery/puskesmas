import { Router } from "express";
import {
  list,
  currentQueue,
  panggil,
  mulai,
  selesai,
  batal,
  lewati,
} from "../controllers/antreanController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", authorize("ADMIN", "PETUGAS", "DOKTER", "PERAWAT", "KEPALA_PUSKESMAS"), list);
router.get("/current", authorize("ADMIN", "PETUGAS", "DOKTER", "PERAWAT", "KEPALA_PUSKESMAS"), currentQueue);
router.patch("/:id/panggil", authorize("ADMIN", "PETUGAS", "DOKTER", "PERAWAT"), panggil);
router.patch("/:id/mulai", authorize("ADMIN", "PETUGAS", "DOKTER", "PERAWAT"), mulai);
router.patch("/:id/selesai", authorize("ADMIN", "PETUGAS", "DOKTER", "PERAWAT"), selesai);
router.patch("/:id/batal", authorize("ADMIN", "PETUGAS", "DOKTER", "PERAWAT"), batal);
router.patch("/:id/lewati", authorize("ADMIN", "PETUGAS", "DOKTER", "PERAWAT"), lewati);

export default router;
