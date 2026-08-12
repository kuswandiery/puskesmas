import { Request, Response } from "express";
import prisma from "../config/prisma";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/response";
import { writeAuditLog } from "../utils/audit";

export const getSettings = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await prisma.pengaturan.findMany({ orderBy: { grup: "asc" } });
  const grouped = settings.reduce<Record<string, Record<string, string>>>((acc, s) => {
    const g = s.grup || "lainnya";
    acc[g] = acc[g] || {};
    acc[g][s.key] = s.value || "";
    return acc;
  }, {});
  return success(res, grouped);
});

export const updateSetting = asyncHandler(async (req: Request, res: Response) => {
  const { key } = req.params;
  const { value, deskripsi } = req.body;

  const setting = await prisma.pengaturan.findUnique({ where: { key } });
  if (!setting) throw new ApiError(404, "Pengaturan tidak ditemukan.");

  const updated = await prisma.pengaturan.update({
    where: { key },
    data: { value: value ?? setting.value, deskripsi: deskripsi ?? setting.deskripsi },
  });

  await writeAuditLog({
    userId: req.user!.id,
    aksi: "SETTING_UPDATE",
    entitas: "Pengaturan",
    referensi: key,
    detail: `Ubah pengaturan ${key}`,
    ip: req.ip,
  });

  return success(res, updated, "Pengaturan berhasil diperbarui.");
});

export const updateSettings = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Record<string, Record<string, string>>;
  let count = 0;

  for (const grup of Object.keys(body)) {
    for (const key of Object.keys(body[grup])) {
      const value = body[grup][key];
      const existing = await prisma.pengaturan.findUnique({ where: { key } });
      if (existing) {
        await prisma.pengaturan.update({ where: { key }, data: { value, grup } });
        count++;
      } else {
        await prisma.pengaturan.create({ data: { key, value, grup } });
        count++;
      }
    }
  }

  await writeAuditLog({
    userId: req.user!.id,
    aksi: "SETTING_BULK_UPDATE",
    entitas: "Pengaturan",
    detail: `Memperbarui ${count} pengaturan`,
    ip: req.ip,
  });

  return success(res, { count }, `Berhasil memperbarui ${count} pengaturan.`);
});
