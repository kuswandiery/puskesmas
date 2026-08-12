import { Router } from "express";
import { crudController } from "../controllers/crudController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
const c = crudController(
  "obat",
  ["nama", "kode"],
  "Obat",
  {
    requiredFields: ["kode", "nama"],
    toCreate: (b) => ({
      kode: String(b.kode).trim().toUpperCase(),
      nama: String(b.nama).trim(),
      satuan: b.satuan ? String(b.satuan) : null,
      stok: b.stok !== undefined ? parseInt(String(b.stok), 10) || 0 : 0,
      stokMinimum: b.stokMinimum !== undefined ? parseInt(String(b.stokMinimum), 10) || 0 : 0,
      expiredAt: b.expiredAt ? new Date(String(b.expiredAt)) : null,
    }),
    toUpdate: (b) => ({
      kode: b.kode !== undefined ? String(b.kode).trim().toUpperCase() : undefined,
      nama: b.nama !== undefined ? String(b.nama).trim() : undefined,
      satuan: b.satuan !== undefined ? (b.satuan ? String(b.satuan) : null) : undefined,
      stok: b.stok !== undefined ? parseInt(String(b.stok), 10) || 0 : undefined,
      stokMinimum: b.stokMinimum !== undefined ? parseInt(String(b.stokMinimum), 10) || 0 : undefined,
      expiredAt: b.expiredAt !== undefined ? (b.expiredAt ? new Date(String(b.expiredAt)) : null) : undefined,
    }),
  }
);

router.use(authenticate, authorize("ADMIN", "APOTEKER", "KEPALA_PUSKESMAS"));

router.get("/", c.list);
router.get("/:id", c.getById);
router.post("/", c.create);
router.put("/:id", c.update);
router.delete("/:id", c.remove);

export default router;
