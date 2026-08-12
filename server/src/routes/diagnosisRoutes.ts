import { Router } from "express";
import { crudController } from "../controllers/crudController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
const c = crudController(
  "diagnosis",
  ["nama", "kode"],
  "Diagnosis",
  {
    requiredFields: ["kode", "nama"],
    toCreate: (b) => ({
      kode: String(b.kode).trim().toUpperCase(),
      nama: String(b.nama).trim(),
      tipe: b.tipe ? String(b.tipe) : "PRIMER",
    }),
    toUpdate: (b) => ({
      kode: b.kode !== undefined ? String(b.kode).trim().toUpperCase() : undefined,
      nama: b.nama !== undefined ? String(b.nama).trim() : undefined,
      tipe: b.tipe !== undefined ? String(b.tipe) : undefined,
    }),
  }
);

router.use(authenticate, authorize("ADMIN", "DOKTER"));

router.get("/", c.list);
router.get("/:id", c.getById);
router.post("/", c.create);
router.put("/:id", c.update);
router.delete("/:id", c.remove);

export default router;
