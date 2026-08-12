import prisma from "../config/prisma";

export async function writeAuditLog(params: {
  userId?: number | null;
  aksi: string;
  entitas?: string;
  referensi?: string;
  detail?: string;
  ip?: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        aksi: params.aksi,
        entitas: params.entitas,
        referensi: params.referensi,
        detail: params.detail,
        ip: params.ip,
      },
    });
  } catch (err) {
    console.error("Gagal menulis audit log:", err);
  }
}
