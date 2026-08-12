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
  if (req.query.pasienId) where.pasienId = parseInt(String(req.query.pasienId), 10);
  if (req.query.tanggal) {
    const d = new Date(String(req.query.tanggal));
    const start = new Date(d);
    start.setHours(0, 0, 0, 0);
    const end = new Date(d);
    end.setHours(23, 59, 59, 999);
    where.tanggal = { gte: start, lte: end };
  }

  const [items, total] = await Promise.all([
    prisma.kunjungan.findMany({
      where: where as never,
      include: {
        pasien: { select: { id: true, noRm: true, nama: true, nik: true, gender: true } },
        poli: { select: { id: true, nama: true, kode: true } },
        dokter: { select: { id: true, nama: true } },
        antrean: true,
      },
      orderBy: { tanggal: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.kunjungan.count({ where: where as never }),
  ]);

  return success(res, { items, total, page, pageSize });
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const kunjungan = await prisma.kunjungan.findUnique({
    where: { id },
    include: {
      pasien: true,
      poli: true,
      dokter: true,
      antrean: true,
      pemeriksaan: { include: { tandaVital: true } },
      diagnosis: { include: { diagnosis: true } },
      tindakan: { include: { tindakan: true } },
      resep: { include: { detail: { include: { obat: true } } } },
      laboratorium: { include: { hasil: true } },
    },
  });
  if (!kunjungan) throw new ApiError(404, "Kunjungan tidak ditemukan.");
  return success(res, kunjungan);
});

export async function getNextNomor(poliId: number): Promise<number> {
  const today = new Date();
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  const end = new Date(today);
  end.setHours(23, 59, 59, 999);

  const last = await prisma.antrean.findFirst({
    where: {
      poliId,
      createdAt: { gte: start, lte: end },
    },
    orderBy: { nomor: "desc" },
  });
  return last ? last.nomor + 1 : 1;
}

export const create = asyncHandler(async (req: Request, res: Response) => {
  const pasienId = parseInt(String(req.body.pasienId), 10);
  const poliId = parseInt(String(req.body.poliId), 10);

  if (!pasienId || !poliId) {
    throw new ApiError(400, "Pasien dan poli wajib diisi.");
  }

  const pasien = await prisma.pasien.findUnique({ where: { id: pasienId } });
  if (!pasien) throw new ApiError(404, "Pasien tidak ditemukan.");
  const poli = await prisma.poli.findUnique({ where: { id: poliId } });
  if (!poli) throw new ApiError(404, "Poli tidak ditemukan.");

  const dokterId = req.body.dokterId ? parseInt(String(req.body.dokterId), 10) : null;
  const jenisPembayaran = req.body.jenisPembayaran || "UMUM";

  const result = await prisma.$transaction(async (tx) => {
    const nomor = await (async () => {
      const today = new Date();
      const start = new Date(today);
      start.setHours(0, 0, 0, 0);
      const end = new Date(today);
      end.setHours(23, 59, 59, 999);
      const last = await tx.antrean.findFirst({
        where: { poliId, createdAt: { gte: start, lte: end } },
        orderBy: { nomor: "desc" },
      });
      return last ? last.nomor + 1 : 1;
    })();

    const kunjungan = await tx.kunjungan.create({
      data: {
        pasienId,
        poliId,
        dokterId,
        jenisPembayaran,
        tanggal: req.body.tanggal ? new Date(String(req.body.tanggal)) : new Date(),
      },
    });

    const antrean = await tx.antrean.create({
      data: { kunjunganId: kunjungan.id, nomor, poliId, status: "MENUNGGU" },
    });

    return { kunjungan, antrean };
  });

  await writeAuditLog({
    userId: req.user?.id,
    aksi: "CREATE",
    entitas: "Kunjungan",
    referensi: String(result.kunjungan.id),
    detail: `Pasien ${pasien.nama} - ${poli.nama}`,
    ip: req.ip,
  });

  return success(
    res,
    { kunjungan: result.kunjungan, antrean: result.antrean },
    `Pasien berhasil didaftarkan. Nomor antrean ${result.antrean.nomor}.`,
    201
  );
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const existing = await prisma.kunjungan.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, "Kunjungan tidak ditemukan.");

  await prisma.kunjungan.delete({ where: { id } });

  await writeAuditLog({
    userId: req.user?.id,
    aksi: "DELETE",
    entitas: "Kunjungan",
    referensi: String(id),
    ip: req.ip,
  });

  return success(res, null, "Kunjungan berhasil dihapus.");
});
