import { Router } from "express";
import {
  list,
  getById,
  create,
  update,
  remove,
  toggleStatus,
} from "../controllers/pasienController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", authorize("ADMIN", "PETUGAS", "DOKTER", "PERAWAT", "KEPALA_PUSKESMAS"), list);
router.get("/:id", authorize("ADMIN", "PETUGAS", "DOKTER", "PERAWAT", "KEPALA_PUSKESMAS"), getById);
router.post("/", authorize("ADMIN", "PETUGAS", "DOKTER"), create);
router.put("/:id", authorize("ADMIN", "PETUGAS", "DOKTER"), update);
router.patch("/:id/status", authorize("ADMIN"), toggleStatus);
router.delete("/:id", authorize("ADMIN"), remove);

export default router;
