import { Router } from "express";
import { crudController } from "../controllers/crudController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
const c = crudController(
  "tindakan",
  ["nama", "kode"],
  "Tindakan",
  {
    requiredFields: ["kode", "nama"],
    toCreate: (b) => ({
      kode: String(b.kode).trim().toUpperCase(),
      nama: String(b.nama).trim(),
      tarif: b.tarif !== undefined && b.tarif !== "" ? Number(b.tarif) : 0,
    }),
    toUpdate: (b) => ({
      kode: b.kode !== undefined ? String(b.kode).trim().toUpperCase() : undefined,
      nama: b.nama !== undefined ? String(b.nama).trim() : undefined,
      tarif: b.tarif !== undefined ? (b.tarif === "" ? 0 : Number(b.tarif)) : undefined,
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
