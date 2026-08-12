import { Router } from "express";
import { crudController } from "../controllers/crudController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
const c = crudController(
  "poli",
  ["nama", "kode"],
  "Poli",
  {
    requiredFields: ["nama", "kode"],
    toCreate: (b) => ({
      nama: String(b.nama).trim(),
      kode: String(b.kode).trim().toUpperCase(),
      deskripsi: b.deskripsi ? String(b.deskripsi) : null,
    }),
    toUpdate: (b) => ({
      nama: b.nama !== undefined ? String(b.nama).trim() : undefined,
      kode: b.kode !== undefined ? String(b.kode).trim().toUpperCase() : undefined,
      deskripsi: b.deskripsi !== undefined ? (b.deskripsi ? String(b.deskripsi) : null) : undefined,
    }),
  }
);

router.use(authenticate, authorize("ADMIN"));

router.get("/", c.list);
router.get("/:id", c.getById);
router.post("/", c.create);
router.put("/:id", c.update);
router.delete("/:id", c.remove);

export default router;
