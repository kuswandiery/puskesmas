import { Router } from "express";
import { list, create, setStatus, inputHasil } from "../controllers/laboratoriumController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", authorize("ADMIN", "LABORATORIUM", "DOKTER", "KEPALA_PUSKESMAS"), list);
router.post("/", authorize("ADMIN", "DOKTER"), create);
router.patch("/:id/status", authorize("ADMIN", "LABORATORIUM"), setStatus);
router.patch("/:id/hasil", authorize("ADMIN", "LABORATORIUM"), inputHasil);

export default router;
