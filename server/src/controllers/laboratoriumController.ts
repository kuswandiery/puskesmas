import { Request, Response } from "express";
import prisma from "../config/prisma";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/response";
import { getPagination } from "../utils/pagination";
import { writeAuditLog } from "../utils/audit";

export const list = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip } = getPagination(req.query);
  const where: Record<string, unknown> = {};
  if (req.query.status) where.status = String(req.query.status);

  const [items, total] = await Promise.all([
    prisma.laboratorium.findMany({
      where: where as never,
      include: {
        kunjungan: {
          include: {
            pasien: { select: { id: true, noRm: true, nama: true, nik: true } },
            poli: { select: { id: true, nama: true } },
          },
        },
        hasil: true,
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.laboratorium.count({ where: where as never }),
  ]);

  return success(res, { items, total, page, pageSize });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const kunjunganId = parseInt(String(req.body.kunjunganId), 10);
  if (!kunjunganId) throw new ApiError(400, "Kunjungan wajib diisi.");
  if (!req.body.jenis) throw new ApiError(400, "Jenis pemeriksaan wajib diisi.");

  const kunjungan = await prisma.kunjungan.findUnique({ where: { id: kunjunganId } });
  if (!kunjungan) throw new ApiError(404, "Kunjungan tidak ditemukan.");

  const tenagaMedis = await prisma.tenagaMedis.findFirst({ where: { userId: req.user?.id } });

  const lab = await prisma.laboratorium.create({
    data: {
      kunjunganId,
      dokterId: tenagaMedis?.id || null,
      jenis: String(req.body.jenis),
      prioritas: req.body.prioritas || "NORMAL",
      catatan: req.body.catatan ? String(req.body.catatan) : null,
    },
  });

  await writeAuditLog({
    userId: req.user?.id,
    aksi: "CREATE",
    entitas: "Laboratorium",
    referensi: String(lab.id),
    detail: String(req.body.jenis),
    ip: req.ip,
  });

  return success(res, lab, "Permintaan laboratorium berhasil dibuat.", 201);
});

export const setStatus = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const lab = await prisma.laboratorium.findUnique({ where: { id } });
  if (!lab) throw new ApiError(404, "Permintaan laboratorium tidak ditemukan.");

  const status = String(req.body.status || "");
  if (!["DIPROSES", "SELESAI"].includes(status)) {
    throw new ApiError(400, "Status tidak valid.");
  }

  const updated = await prisma.laboratorium.update({ where: { id }, data: { status: status as never } });

  await writeAuditLog({
    userId: req.user?.id,
    aksi: "UPDATE",
    entitas: "Laboratorium",
    referensi: String(id),
    detail: `Status ${status}`,
    ip: req.ip,
  });

  return success(res, updated, "Status laboratorium berhasil diperbarui.");
});

export const inputHasil = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const lab = await prisma.laboratorium.findUnique({ where: { id } });
  if (!lab) throw new ApiError(404, "Permintaan laboratorium tidak ditemukan.");

  const items = Array.isArray(req.body.items) ? req.body.items : [];
  if (items.length === 0) throw new ApiError(400, "Minimal satu hasil wajib diisi.");

  const tenagaMedis = await prisma.tenagaMedis.findFirst({ where: { userId: req.user?.id } });

  const updated = await prisma.$transaction(async (tx) => {
    // delete existing results then recreate
    await tx.hasilLab.deleteMany({ where: { laboratoriumId: id } });
    for (const item of items) {
      await tx.hasilLab.create({
        data: {
          laboratoriumId: id,
          pemeriksaan: String(item.pemeriksaan || "Pemeriksaan"),
          hasil: item.hasil ? String(item.hasil) : null,
          nilaiNormal: item.nilaiNormal ? String(item.nilaiNormal) : null,
          satuan: item.satuan ? String(item.satuan) : null,
          catatan: item.catatan ? String(item.catatan) : null,
          petugasId: tenagaMedis?.id || null,
        },
      });
    }
    return tx.laboratorium.update({
      where: { id },
      data: { status: "SELESAI" },
      include: { hasil: true },
    });
  });

  await writeAuditLog({
    userId: req.user?.id,
    aksi: "INPUT_HASIL",
    entitas: "Laboratorium",
    referensi: String(id),
    ip: req.ip,
  });

  return success(res, updated, "Hasil laboratorium berhasil disimpan.");
});
