import { Request, Response } from "express";
import prisma from "../config/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/response";

export const listNotifications = asyncHandler(async (req: Request, res: Response) => {
  const items = await prisma.notifikasi.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const unread = items.filter((n) => !n.isRead).length;
  return success(res, { items, unread });
});

export const markAllRead = asyncHandler(async (req: Request, res: Response) => {
  await prisma.notifikasi.updateMany({
    where: { userId: req.user!.id, isRead: false },
    data: { isRead: true },
  });
  return success(res, null, "Semua notifikasi ditandai sudah dibaca.");
});

export const markRead = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await prisma.notifikasi.updateMany({
    where: { id, userId: req.user!.id },
    data: { isRead: true },
  });
  return success(res, null, "Notifikasi ditandai sudah dibaca.");
});

export async function notify(userId: number, judul: string, pesan?: string, tipe = "INFO", link?: string) {
  try {
    await prisma.notifikasi.create({ data: { userId, judul, pesan, tipe, link } });
  } catch (err) {
    console.error("Gagal membuat notifikasi:", err);
  }
}
