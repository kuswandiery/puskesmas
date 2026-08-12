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
    prisma.resep.findMany({
      where: where as never,
      include: {
        kunjungan: {
          include: {
            pasien: { select: { id: true, noRm: true, nama: true, nik: true } },
            poli: { select: { id: true, nama: true } },
          },
        },
        detail: { include: { obat: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.resep.count({ where: where as never }),
  ]);

  return success(res, { items, total, page, pageSize });
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const resep = await prisma.resep.findUnique({
    where: { id },
    include: {
      kunjungan: { include: { pasien: true, poli: true, dokter: true } },
      detail: { include: { obat: true } },
    },
  });
  if (!resep) throw new ApiError(404, "Resep tidak ditemukan.");
  return success(res, resep);
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const kunjunganId = parseInt(String(req.body.kunjunganId), 10);
  if (!kunjunganId) throw new ApiError(400, "Kunjungan wajib diisi.");

  const kunjungan = await prisma.kunjungan.findUnique({ where: { id: kunjunganId } });
  if (!kunjungan) throw new ApiError(404, "Kunjungan tidak ditemukan.");

  const items = Array.isArray(req.body.items) ? req.body.items : [];
  if (items.length === 0) throw new ApiError(400, "Resep harus memiliki minimal satu obat.");

  const tenagaMedis = await prisma.tenagaMedis.findFirst({ where: { userId: req.user?.id } });

  const resep = await prisma.resep.create({
    data: {
      kunjunganId,
      dokterId: tenagaMedis?.id || null,
      catatan: req.body.catatan ? String(req.body.catatan) : null,
      detail: {
        create: items.map((item: any) => ({
          obatId: parseInt(String(item.obatId), 10),
          dosis: item.dosis ? String(item.dosis) : null,
          jumlah: parseInt(String(item.jumlah), 10) || 1,
          frekuensi: item.frekuensi ? String(item.frekuensi) : null,
          aturanPakai: item.aturanPakai ? String(item.aturanPakai) : null,
          catatan: item.catatan ? String(item.catatan) : null,
        })),
      },
    },
    include: { detail: { include: { obat: true } } },
  });

  await writeAuditLog({
    userId: req.user?.id,
    aksi: "CREATE",
    entitas: "Resep",
    referensi: String(resep.id),
    detail: `Kunjungan ${kunjunganId}`,
    ip: req.ip,
  });

  return success(res, resep, "Resep berhasil dibuat dan dikirim ke apotek.", 201);
});

export const setStatus = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const resep = await prisma.resep.findUnique({ where: { id }, include: { detail: true } });
  if (!resep) throw new ApiError(404, "Resep tidak ditemukan.");

  const status = String(req.body.status || "");

  // Pengeluaran obat hanya sekali pada saat selesai
  if (status === "SELESAI" && resep.status !== "SELESAI") {
    const result = await prisma.$transaction(async (tx) => {
      for (const d of resep.detail) {
        const obat = await tx.obat.findUnique({ where: { id: d.obatId } });
        if (!obat) throw new ApiError(404, `Obat tidak ditemukan: ${d.obatId}`);
        if (obat.stok < d.jumlah) {
          throw new ApiError(409, `Stok obat ${obat.nama} tidak mencukupi (tersisa ${obat.stok}).`);
        }
        await tx.obat.update({
          where: { id: d.obatId },
          data: { stok: { decrement: d.jumlah } },
        });
        await tx.stokLog.create({
          data: {
            obatId: d.obatId,
            perubahan: -d.jumlah,
            jenis: "RESEP_KELUAR",
            keterangan: `Resep #${id}`,
            userId: req.user?.id,
          },
        });
      }
      const updated = await tx.resep.update({
        where: { id },
        data: { status: "SELESAI" },
        include: { detail: { include: { obat: true } } },
      });
      return updated;
    });

    await writeAuditLog({
      userId: req.user?.id,
      aksi: "KELUARKAN_OBAT",
      entitas: "Resep",
      referensi: String(id),
      detail: `Obat dikeluarkan untuk resep #${id}`,
      ip: req.ip,
    });

    return success(res, result, "Resep selesai dan stok obat berhasil dikurangi.");
  }

  if (status === "DIPROSES") {
    const updated = await prisma.resep.update({
      where: { id },
      data: { status: "DIPROSES" },
      include: { detail: { include: { obat: true } } },
    });
    return success(res, updated, "Resep sedang diproses.");
  }

  if (status === "DIBATALKAN") {
    const updated = await prisma.resep.update({
      where: { id },
      data: { status: "DIBATALKAN" },
    });
    return success(res, updated, "Resep dibatalkan.");
  }

  throw new ApiError(400, "Status tidak valid.");
});
