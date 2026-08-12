import { Request, Response } from "express";
import prisma from "../config/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/response";

export const getDashboard = asyncHandler(async (_req: Request, res: Response) => {
  const startToday = new Date();
  startToday.setHours(0, 0, 0, 0);

  const endToday = new Date();
  endToday.setHours(23, 59, 59, 999);

  const [
    pasienHariIni,
    totalPasien,
    kunjunganHariIni,
    pasienMenunggu,
    sedangDiperiksa,
    totalTenagaMedis,
    totalObat,
    labMenunggu,
    jenisKelamin,
    kunjungan7Hari,
    poliCounts,
  ] = await Promise.all([
    prisma.pasien.count({ where: { createdAt: { gte: startToday, lte: endToday } } }),
    prisma.pasien.count(),
    prisma.kunjungan.count({ where: { tanggal: { gte: startToday, lte: endToday } } }),
    prisma.antrean.count({ where: { status: "MENUNGGU" } }),
    prisma.antrean.count({ where: { status: "DIPERIKSA" } }),
    prisma.tenagaMedis.count({ where: { status: "AKTIF" } }),
    prisma.obat.count(),
    prisma.laboratorium.count({ where: { status: "MENUNGGU" } }),
    prisma.pasien.groupBy({ by: ["gender"], _count: { _all: true } }),
    prisma.kunjungan.groupBy({
      by: ["tanggal"],
      where: { tanggal: { gte: new Date(Date.now() - 6 * 86400000) } },
      _count: { _all: true },
    }),
    prisma.kunjungan.groupBy({
      by: ["poliId"],
      _count: { _all: true },
    }),
  ]);

  const poliList = await prisma.poli.findMany({ select: { id: true, nama: true } });

  const charts = {
    kunjungan7Hari: kunjungan7Hari
      .map((k) => ({ tanggal: k.tanggal, jumlah: k._count._all }))
      .sort((a, b) => a.tanggal.getTime() - b.tanggal.getTime()),
    perPoli: poliCounts.map((p) => {
      const poli = poliList.find((x) => x.id === p.poliId);
      return { nama: poli?.nama || "-", jumlah: p._count._all };
    }),
    gender: jenisKelamin.map((g) => ({ gender: g.gender, jumlah: g._count._all })),
  };

  // obat menipis list
  const aktifObat = await prisma.obat.findMany({
    where: { status: "AKTIF" },
    select: { id: true, nama: true, stok: true, stokMinimum: true, kode: true },
  });
  const obatMenipisList = aktifObat
    .filter((o) => o.stok <= o.stokMinimum)
    .sort((a, b) => a.stok - b.stok);

  return success(
    res,
    {
      stats: {
        pasienHariIni,
        totalPasien,
        kunjunganHariIni,
        pasienMenunggu,
        sedangDiperiksa,
        totalTenagaMedis,
        totalObat,
        obatMenipis: obatMenipisList.length,
        labMenunggu,
      },
      charts,
      obatMenipisList,
    },
    "Dashboard berhasil dimuat."
  );
});
