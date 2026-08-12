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

  if (req.query.poliId) where.poliId = parseInt(String(req.query.poliId), 10);
  if (req.query.status) where.status = String(req.query.status);

  // default: antrean hari ini jika tidak ada filter tanggal
  if (!req.query.tanggal) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    where.createdAt = { gte: start, lte: end };
  } else {
    const d = new Date(String(req.query.tanggal));
    const start = new Date(d);
    start.setHours(0, 0, 0, 0);
    const end = new Date(d);
    end.setHours(23, 59, 59, 999);
    where.createdAt = { gte: start, lte: end };
  }

  const [items, total] = await Promise.all([
    prisma.antrean.findMany({
      where: where as never,
      include: {
        kunjungan: {
          include: {
            pasien: { select: { id: true, noRm: true, nama: true, nik: true, gender: true } },
            poli: { select: { id: true, nama: true } },
            dokter: { select: { id: true, nama: true } },
          },
        },
      },
      orderBy: [{ status: "asc" }, { nomor: "asc" }],
      skip,
      take: pageSize,
    }),
    prisma.antrean.count({ where: where as never }),
  ]);

  return success(res, { items, total, page, pageSize });
});

export const currentQueue = asyncHandler(async (_req: Request, res: Response) => {
  const today = new Date();
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  const end = new Date(today);
  end.setHours(23, 59, 59, 999);

  const [menunggu, dipanggil, diperiksa] = await Promise.all([
    prisma.antrean.count({ where: { createdAt: { gte: start, lte: end }, status: "MENUNGGU" } }),
    prisma.antrean.findMany({
      where: { createdAt: { gte: start, lte: end }, status: "DIPANGGIL" },
      include: { kunjungan: { include: { pasien: true, poli: true } } },
      orderBy: { waktuPanggil: "desc" },
      take: 3,
    }),
    prisma.antrean.findMany({
      where: { createdAt: { gte: start, lte: end }, status: "DIPERIKSA" },
      include: { kunjungan: { include: { pasien: true, poli: true } } },
      orderBy: { waktuMulai: "desc" },
      take: 3,
    }),
  ]);

  return success(res, { menunggu, dipanggil, diperiksa });
});

export const panggil = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const antrean = await prisma.antrean.findUnique({ where: { id } });
  if (!antrean) throw new ApiError(404, "Antrean tidak ditemukan.");

  const updated = await prisma.antrean.update({
    where: { id },
    data: { status: "DIPANGGIL", waktuPanggil: new Date() },
  });

  await writeAuditLog({
    userId: req.user?.id,
    aksi: "PANGGIL",
    entitas: "Antrean",
    referensi: String(id),
    ip: req.ip,
  });

  return success(res, updated, `Antrean nomor ${antrean.nomor} telah dipanggil.`);
});

export const mulai = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const antrean = await prisma.antrean.findUnique({ where: { id } });
  if (!antrean) throw new ApiError(404, "Antrean tidak ditemukan.");

  const updated = await prisma.antrean.update({
    where: { id },
    data: { status: "DIPERIKSA", waktuMulai: new Date() },
  });

  await writeAuditLog({
    userId: req.user?.id,
    aksi: "MULAI",
    entitas: "Antrean",
    referensi: String(id),
    ip: req.ip,
  });

  return success(res, updated, "Pasien mulai diperiksa.");
});

export const selesai = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const antrean = await prisma.antrean.findUnique({ where: { id } });
  if (!antrean) throw new ApiError(404, "Antrean tidak ditemukan.");

  const updated = await prisma.antrean.update({
    where: { id },
    data: { status: "SELESAI", waktuSelesai: new Date() },
  });

  await writeAuditLog({
    userId: req.user?.id,
    aksi: "SELESAI",
    entitas: "Antrean",
    referensi: String(id),
    ip: req.ip,
  });

  return success(res, updated, "Antrean selesai.");
});

export const batal = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const antrean = await prisma.antrean.findUnique({ where: { id } });
  if (!antrean) throw new ApiError(404, "Antrean tidak ditemukan.");

  const updated = await prisma.antrean.update({
    where: { id },
    data: { status: "BATAL", waktuSelesai: new Date() },
  });

  await writeAuditLog({
    userId: req.user?.id,
    aksi: "BATAL",
    entitas: "Antrean",
    referensi: String(id),
    ip: req.ip,
  });

  return success(res, updated, "Antrean dibatalkan.");
});

export const lewati = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const antrean = await prisma.antrean.findUnique({ where: { id } });
  if (!antrean) throw new ApiError(404, "Antrean tidak ditemukan.");

  const updated = await prisma.antrean.update({
    where: { id },
    data: { status: "MENUNGGU" },
  });

  return success(res, updated, `Antrean nomor ${antrean.nomor} dilewati.`);
});
