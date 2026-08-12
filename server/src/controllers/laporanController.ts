import { Request, Response } from "express";
import prisma from "../config/prisma";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/response";

function getDateRange(req: Request): { start: Date; end: Date } {
  const { periode, start, end } = req.query;
  const now = new Date();
  const range = { start: new Date(now), end: new Date(now) };

  switch (periode) {
    case "hari": {
      const s = new Date(now);
      s.setHours(0, 0, 0, 0);
      const e = new Date(now);
      e.setHours(23, 59, 59, 999);
      return { start: s, end: e };
    }
    case "minggu": {
      const s = new Date(now);
      s.setDate(s.getDate() - 6);
      s.setHours(0, 0, 0, 0);
      const e = new Date(now);
      e.setHours(23, 59, 59, 999);
      return { start: s, end: e };
    }
    case "bulan": {
      const s = new Date(now.getFullYear(), now.getMonth(), 1);
      const e = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      return { start: s, end: e };
    }
    case "tahun": {
      const s = new Date(now.getFullYear(), 0, 1);
      const e = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
      return { start: s, end: e };
    }
    default: {
      if (start && end) {
        range.start = new Date(String(start));
        range.start.setHours(0, 0, 0, 0);
        range.end = new Date(String(end));
        range.end.setHours(23, 59, 59, 999);
        return range;
      }
      // default: hari ini
      range.start.setHours(0, 0, 0, 0);
      range.end.setHours(23, 59, 59, 999);
      return range;
    }
  }
}

export const laporanKunjungan = asyncHandler(async (req: Request, res: Response) => {
  const { start, end } = getDateRange(req);

  const [total, perPoli, perStatus, perPembayaran] = await Promise.all([
    prisma.kunjungan.count({ where: { tanggal: { gte: start, lte: end } } }),
    prisma.kunjungan.groupBy({ by: ["poliId"], where: { tanggal: { gte: start, lte: end } }, _count: { _all: true } }),
    prisma.antrean.groupBy({ by: ["status"], where: { createdAt: { gte: start, lte: end } }, _count: { _all: true } }),
    prisma.kunjungan.groupBy({ by: ["jenisPembayaran"], where: { tanggal: { gte: start, lte: end } }, _count: { _all: true } }),
  ]);

  const polis = await prisma.poli.findMany({ select: { id: true, nama: true } });

  const rincian = await prisma.kunjungan.findMany({
    where: { tanggal: { gte: start, lte: end } },
    include: { pasien: { select: { nama: true, noRm: true, nik: true, gender: true } }, poli: true, dokter: true, antrean: true },
    orderBy: { tanggal: "desc" },
    take: 1000,
  });

  return success(res, {
    total,
    perPoli: perPoli.map((p) => ({ nama: polis.find((x) => x.id === p.poliId)?.nama || "-", jumlah: p._count._all })),
    perStatus: perStatus.map((s) => ({ status: s.status, jumlah: s._count._all })),
    perPembayaran: perPembayaran.map((p) => ({ jenis: p.jenisPembayaran, jumlah: p._count._all })),
    rincian,
    range: { start, end },
  });
});

export const laporanDiagnosis = asyncHandler(async (req: Request, res: Response) => {
  const { start, end } = getDateRange(req);
  const groups = await prisma.diagnosisKunjungan.groupBy({
    by: ["diagnosisId"],
    where: { kunjungan: { tanggal: { gte: start, lte: end } } },
    _count: { _all: true },
  });
  const diagnoses = await prisma.diagnosis.findMany({ select: { id: true, kode: true, nama: true } });

  const data = groups
    .map((g) => {
      const d = diagnoses.find((x) => x.id === g.diagnosisId);
      return { kode: d?.kode || "-", nama: d?.nama || "-", jumlah: g._count._all };
    })
    .sort((a, b) => b.jumlah - a.jumlah);

  return success(res, { data, total: data.reduce((s, d) => s + d.jumlah, 0), range: { start, end } });
});

export const laporanObat = asyncHandler(async (req: Request, res: Response) => {
  const { start, end } = getDateRange(req);
  const logs = await prisma.stokLog.groupBy({
    by: ["obatId", "jenis"],
    where: { createdAt: { gte: start, lte: end } },
    _sum: { perubahan: true },
  });
  const obats = await prisma.obat.findMany({ select: { id: true, kode: true, nama: true, stok: true, stokMinimum: true } });

  const data = obats.map((o) => {
    const keluar = logs.find((l) => l.obatId === o.id && l.jenis === "RESEP_KELUAR");
    return {
      kode: o.kode,
      nama: o.nama,
      stok: o.stok,
      stokMinimum: o.stokMinimum,
      keluar: Math.abs(keluar?._sum.perubahan || 0),
    };
  });

  return success(res, { data, range: { start, end } });
});

export const laporanLaboratorium = asyncHandler(async (req: Request, res: Response) => {
  const { start, end } = getDateRange(req);
  const [total, perStatus, items] = await Promise.all([
    prisma.laboratorium.count({ where: { createdAt: { gte: start, lte: end } } }),
    prisma.laboratorium.groupBy({ by: ["status"], where: { createdAt: { gte: start, lte: end } }, _count: { _all: true } }),
    prisma.laboratorium.findMany({
      where: { createdAt: { gte: start, lte: end } },
      include: { kunjungan: { include: { pasien: { select: { nama: true, noRm: true } } } }, hasil: true },
      orderBy: { createdAt: "desc" },
      take: 1000,
    }),
  ]);

  return success(res, {
    total,
    perStatus: perStatus.map((s) => ({ status: s.status, jumlah: s._count._all })),
    items,
    range: { start, end },
  });
});

export const exportCsv = asyncHandler(async (req: Request, res: Response) => {
  const type = String(req.query.type || "kunjungan");
  const { start, end } = getDateRange(req);

  let csv = "";
  let filename = `laporan-${type}-${Date.now()}.csv`;

  if (type === "kunjungan") {
    const rows = await prisma.kunjungan.findMany({
      where: { tanggal: { gte: start, lte: end } },
      include: { pasien: true, poli: true },
      orderBy: { tanggal: "desc" },
      take: 10000,
    });
    csv = "Tanggal,No RM,Nama,NIK,Jenis Kelamin,Poli,Pembayaran\n" +
      rows
        .map((r) =>
          [r.tanggal.toISOString(), r.pasien.noRm, r.pasien.nama, r.pasien.nik, r.pasien.gender, r.poli.nama, r.jenisPembayaran]
            .map((x) => `"${String(x).replace(/"/g, '""')}"`)
            .join(",")
        )
        .join("\n");
  } else if (type === "obat") {
    const rows = await prisma.obat.findMany();
    csv = "Kode,Nama,Satuan,Stok,Minimum\n" +
      rows.map((r) => [r.kode, r.nama, r.satuan || "", r.stok, r.stokMinimum].map((x) => `"${String(x)}"`).join(",")).join("\n");
  } else if (type === "pasien") {
    const rows = await prisma.pasien.findMany({ orderBy: { createdAt: "desc" }, take: 10000 });
    csv = "No RM,NIK,Nama,Jenis Kelamin,Telepon,Alamat\n" +
      rows.map((r) => [r.noRm, r.nik, r.nama, r.gender, r.telepon || "", r.alamat || ""].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n");
  } else {
    throw new ApiError(400, "Tipe laporan tidak valid.");
  }

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send("\uFEFF" + csv);
});
