import { Router } from "express";
import { list, getById, create, setStatus } from "../controllers/resepController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", authorize("ADMIN", "APOTEKER", "KEPALA_PUSKESMAS", "DOKTER"), list);
router.get("/:id", authorize("ADMIN", "APOTEKER", "KEPALA_PUSKESMAS", "DOKTER"), getById);
router.post("/", authorize("ADMIN", "DOKTER"), create);
router.patch("/:id/status", authorize("ADMIN", "APOTEKER"), setStatus);

export default router;
