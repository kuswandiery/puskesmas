import { Request, Response } from "express";
import prisma from "../config/prisma";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/response";
import { getPagination, buildSearch } from "../utils/pagination";
import { writeAuditLog } from "../utils/audit";

function validate(body: Record<string, unknown>) {
  if (!body.nama || !String(body.nama).trim()) {
    throw new ApiError(400, "Nama pasien wajib diisi.");
  }
  if (!body.gender) {
    throw new ApiError(400, "Jenis kelamin wajib diisi.");
  }
  if (!body.nik || !String(body.nik).trim()) {
    throw new ApiError(400, "NIK wajib diisi.");
  }
}

function genNoRm(): string {
  const date = new Date();
  const y = String(date.getFullYear());
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const rand = Math.floor(Math.random() * 900000 + 100000);
  return `RM-${y}${m}${d}-${rand}`;
}

export const list = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip } = getPagination(req.query);
  const searchWhere = buildSearch(req.query.search, ["nama", "nik", "noRm", "telepon"]);

  const where = { ...searchWhere } as Record<string, unknown>;

  const [items, total] = await Promise.all([
    prisma.pasien.findMany({
      where: where as never,
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.pasien.count({ where: where as never }),
  ]);

  return success(res, { items, total, page, pageSize });
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const pasien = await prisma.pasien.findUnique({ where: { id } });
  if (!pasien) throw new ApiError(404, "Pasien tidak ditemukan.");
  return success(res, pasien);
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  validate(req.body);
  const noRm = genNoRm();
  const pasien = await prisma.pasien.create({
    data: {
      noRm,
      nik: String(req.body.nik),
      nama: String(req.body.nama).trim(),
      tempatLahir: req.body.tempatLahir ? String(req.body.tempatLahir) : null,
      tanggalLahir: req.body.tanggalLahir ? new Date(req.body.tanggalLahir) : null,
      gender: req.body.gender,
      alamat: req.body.alamat ? String(req.body.alamat) : null,
      telepon: req.body.telepon ? String(req.body.telepon) : null,
      pekerjaan: req.body.pekerjaan ? String(req.body.pekerjaan) : null,
      statusPerkawinan: req.body.statusPerkawinan ? String(req.body.statusPerkawinan) : null,
      namaKepalaKeluarga: req.body.namaKepalaKeluarga ? String(req.body.namaKepalaKeluarga) : null,
    },
  });

  await writeAuditLog({
    userId: req.user?.id,
    aksi: "CREATE",
    entitas: "Pasien",
    referensi: String(pasien.id),
    detail: pasien.nama,
    ip: req.ip,
  });

  return success(res, pasien, "Data pasien berhasil disimpan.", 201);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const existing = await prisma.pasien.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, "Pasien tidak ditemukan.");

  const pasien = await prisma.pasien.update({
    where: { id },
    data: {
      nik: req.body.nik !== undefined ? String(req.body.nik) : existing.nik,
      nama: req.body.nama !== undefined ? String(req.body.nama).trim() : existing.nama,
      tempatLahir: req.body.tempatLahir !== undefined ? (req.body.tempatLahir ? String(req.body.tempatLahir) : null) : existing.tempatLahir,
      tanggalLahir: req.body.tanggalLahir !== undefined ? (req.body.tanggalLahir ? new Date(req.body.tanggalLahir) : null) : existing.tanggalLahir,
      gender: req.body.gender !== undefined ? req.body.gender : existing.gender,
      alamat: req.body.alamat !== undefined ? (req.body.alamat ? String(req.body.alamat) : null) : existing.alamat,
      telepon: req.body.telepon !== undefined ? (req.body.telepon ? String(req.body.telepon) : null) : existing.telepon,
      pekerjaan: req.body.pekerjaan !== undefined ? (req.body.pekerjaan ? String(req.body.pekerjaan) : null) : existing.pekerjaan,
      statusPerkawinan: req.body.statusPerkawinan !== undefined ? (req.body.statusPerkawinan ? String(req.body.statusPerkawinan) : null) : existing.statusPerkawinan,
      namaKepalaKeluarga: req.body.namaKepalaKeluarga !== undefined ? (req.body.namaKepalaKeluarga ? String(req.body.namaKepalaKeluarga) : null) : existing.namaKepalaKeluarga,
    },
  });

  await writeAuditLog({
    userId: req.user?.id,
    aksi: "UPDATE",
    entitas: "Pasien",
    referensi: String(id),
    detail: pasien.nama,
    ip: req.ip,
  });

  return success(res, pasien, "Data pasien berhasil diperbarui.");
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const existing = await prisma.pasien.findUnique({
    where: { id },
    include: { _count: { select: { kunjungan: true } } },
  });
  if (!existing) throw new ApiError(404, "Pasien tidak ditemukan.");

  if (existing._count.kunjungan > 0) {
    throw new ApiError(
      409,
      "Pasien ini memiliki riwayat kunjungan. Data tidak dapat dihapus permanen; gunakan status nonaktif."
    );
  }

  await prisma.pasien.delete({ where: { id } });

  await writeAuditLog({
    userId: req.user?.id,
    aksi: "DELETE",
    entitas: "Pasien",
    referensi: String(id),
    detail: existing.nama,
    ip: req.ip,
  });

  return success(res, null, "Data pasien berhasil dihapus.");
});

export const toggleStatus = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const existing = await prisma.pasien.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, "Pasien tidak ditemukan.");

  const pasien = await prisma.pasien.update({
    where: { id },
    data: { status: existing.status === "AKTIF" ? "NONAKTIF" : "AKTIF" },
  });

  return success(res, pasien, "Status pasien berhasil diperbarui.");
});
