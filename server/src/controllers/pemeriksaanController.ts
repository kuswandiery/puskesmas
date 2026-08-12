import { Request, Response } from "express";
import prisma from "../config/prisma";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/response";
import { writeAuditLog } from "../utils/audit";

function parseIds(value: unknown): number[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((v) => parseInt(String(v), 10)).filter((n) => !isNaN(n));
  return [parseInt(String(value), 10)].filter((n) => !isNaN(n));
}

export const create = asyncHandler(async (req: Request, res: Response) => {
  const kunjunganId = parseInt(String(req.body.kunjunganId), 10);
  if (!kunjunganId) throw new ApiError(400, "Kunjungan wajib diisi.");

  const kunjungan = await prisma.kunjungan.findUnique({ where: { id: kunjunganId } });
  if (!kunjungan) throw new ApiError(404, "Kunjungan tidak ditemukan.");

  const role = req.user?.role;
  const tenagaMedis = await prisma.tenagaMedis.findFirst({ where: { userId: req.user?.id } });
  const dokterId = tenagaMedis?.id || null;
  const perawatId = role === "PERAWAT" ? tenagaMedis?.id || null : null;

  const result = await prisma.$transaction(async (tx) => {
    const pemeriksaan = await tx.pemeriksaan.create({
      data: {
        kunjunganId,
        dokterId,
        perawatId,
        keluhan: req.body.keluhan ? String(req.body.keluhan) : null,
        riwayatPenyakit: req.body.riwayatPenyakit ? String(req.body.riwayatPenyakit) : null,
        pemeriksaanFisik: req.body.pemeriksaanFisik ? String(req.body.pemeriksaanFisik) : null,
        catatanDokter: req.body.catatanDokter ? String(req.body.catatanDokter) : null,
      },
    });

    const tv = req.body.tandaVital as Record<string, unknown> | undefined;
    if (tv) {
      await tx.tandaVital.create({
        data: {
          pemeriksaanId: pemeriksaan.id,
          tekananDarah: tv.tekananDarah ? String(tv.tekananDarah) : null,
          suhu: tv.suhu ? Number(tv.suhu) : null,
          nadi: tv.nadi ? Number(tv.nadi) : null,
          respirasi: tv.respirasi ? Number(tv.respirasi) : null,
          beratBadan: tv.beratBadan ? Number(tv.beratBadan) : null,
          tinggiBadan: tv.tinggiBadan ? Number(tv.tinggiBadan) : null,
        },
      });
    }

    const diagnosisIds = parseIds(req.body.diagnosisIds);
    if (diagnosisIds.length > 0) {
      const utama = req.body.diagnosisUtama ? parseInt(String(req.body.diagnosisUtama), 10) : null;
      for (const d of diagnosisIds) {
        await tx.diagnosisKunjungan.create({
          data: { kunjunganId, diagnosisId: d, utama: utama === d },
        });
      }
    }

    const tindakanIds = parseIds(req.body.tindakanIds);
    if (tindakanIds.length > 0) {
      for (const t of tindakanIds) {
        await tx.tindakanKunjungan.create({
          data: { kunjunganId, tindakanId: t },
        });
      }
    }

    // mark antrean as DIPERIKSA if not already started
    await tx.antrean.updateMany({
      where: { kunjunganId, status: { in: ["MENUNGGU", "DIPANGGIL"] } },
      data: { status: "DIPERIKSA", waktuMulai: new Date() },
    });

    return pemeriksaan;
  });

  await writeAuditLog({
    userId: req.user?.id,
    aksi: "CREATE",
    entitas: "Pemeriksaan",
    referensi: String(kunjunganId),
    detail: `Kunjungan ${kunjunganId}`,
    ip: req.ip,
  });

  return success(res, result, "Data pemeriksaan berhasil disimpan.", 201);
});

export const getByKunjungan = asyncHandler(async (req: Request, res: Response) => {
  const kunjunganId = parseInt(req.params.kunjunganId, 10);
  const pemeriksaan = await prisma.pemeriksaan.findMany({
    where: { kunjunganId },
    include: {
      tandaVital: true,
      kunjungan: { include: { pasien: true, poli: true, dokter: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return success(res, pemeriksaan);
});

export const rekamMedisPasien = asyncHandler(async (req: Request, res: Response) => {
  const pasienId = parseInt(req.params.pasienId, 10);
  if (!pasienId) throw new ApiError(400, "Pasien wajib diisi.");

  const pasien = await prisma.pasien.findUnique({ where: { id: pasienId } });
  if (!pasien) throw new ApiError(404, "Pasien tidak ditemukan.");

  const kunjungan = await prisma.kunjungan.findMany({
    where: { pasienId },
    include: {
      poli: true,
      dokter: true,
      antrean: true,
      pemeriksaan: { include: { tandaVital: true } },
      diagnosis: { include: { diagnosis: true } },
      tindakan: { include: { tindakan: true } },
      resep: { include: { detail: { include: { obat: true } } } },
      laboratorium: { include: { hasil: true } },
    },
    orderBy: { tanggal: "desc" },
  });

  return success(res, { pasien, kunjungan });
});
