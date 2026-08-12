import { Router } from "express";
import { crudController } from "../controllers/crudController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();
const c = crudController(
  "tenagaMedis",
  ["nama", "nip"],
  "Tenaga Medis",
  {
    requiredFields: ["nama"],
    toCreate: (b) => ({
      nama: String(b.nama).trim(),
      nip: b.nip ? String(b.nip) : null,
      jabatan: b.jabatan ? String(b.jabatan) : null,
      profesi: b.profesi ? String(b.profesi) : null,
      poliId: b.poliId ? parseInt(String(b.poliId), 10) : null,
      nomorSip: b.nomorSip ? String(b.nomorSip) : null,
    }),
    toUpdate: (b) => ({
      nama: b.nama !== undefined ? String(b.nama).trim() : undefined,
      nip: b.nip !== undefined ? (b.nip ? String(b.nip) : null) : undefined,
      jabatan: b.jabatan !== undefined ? (b.jabatan ? String(b.jabatan) : null) : undefined,
      profesi: b.profesi !== undefined ? (b.profesi ? String(b.profesi) : null) : undefined,
      poliId: b.poliId !== undefined ? (b.poliId ? parseInt(String(b.poliId), 10) : null) : undefined,
      nomorSip: b.nomorSip !== undefined ? (b.nomorSip ? String(b.nomorSip) : null) : undefined,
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
