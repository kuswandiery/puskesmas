import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/response";
import { getPagination, buildSearch } from "../utils/pagination";
import { writeAuditLog } from "../utils/audit";

type ModelName = "poli" | "obat" | "diagnosis" | "tindakan" | "tenagaMedis";

const prisma = new PrismaClient();

export function crudController(
  model: ModelName,
  searchFields: string[],
  entityLabel: string,
  options?: {
    requiredFields?: string[];
    // transform/create/update data
    toCreate?: (body: Record<string, unknown>) => Record<string, unknown>;
    toUpdate?: (body: Record<string, unknown>) => Record<string, unknown>;
    unique?: boolean;
  }
) {
  const createData = options?.toCreate || ((body) => body as Record<string, unknown>);
  const updateData = options?.toUpdate || ((body) => body as Record<string, unknown>);

  return {
    list: asyncHandler(async (req: Request, res: Response) => {
      const { page, pageSize, skip } = getPagination(req.query);
      const searchWhere = buildSearch(req.query.search, searchFields);
      const where = { ...searchWhere } as Record<string, unknown>;
      const dbModel = prisma[model] as any;

      const [items, total] = await Promise.all([
        dbModel.findMany({
          where: where as never,
          orderBy: { id: "desc" },
          skip,
          take: pageSize,
        }),
        dbModel.count({ where: where as never }),
      ]);
      return success(res, { items, total, page, pageSize });
    }),

    getById: asyncHandler(async (req: Request, res: Response) => {
      const id = parseInt(req.params.id, 10);
      const dbModel = prisma[model] as any;
      const item = await dbModel.findUnique({ where: { id } });
      if (!item) throw new ApiError(404, `${entityLabel} tidak ditemukan.`);
      return success(res, item);
    }),

    create: asyncHandler(async (req: Request, res: Response) => {
      if (options?.requiredFields) {
        for (const field of options.requiredFields) {
          if (!req.body[field]) {
            throw new ApiError(400, `${field} wajib diisi.`);
          }
        }
      }
      const dbModel = prisma[model] as any;
      const item = await dbModel.create({ data: createData(req.body) });

      await writeAuditLog({
        userId: req.user?.id,
        aksi: "CREATE",
        entitas: entityLabel,
        referensi: String(item.id),
        detail: item.nama || item.kode || "",
        ip: req.ip,
      });

      return success(res, item, `${entityLabel} berhasil disimpan.`, 201);
    }),

    update: asyncHandler(async (req: Request, res: Response) => {
      const id = parseInt(req.params.id, 10);
      const dbModel = prisma[model] as any;
      const existing = await dbModel.findUnique({ where: { id } });
      if (!existing) throw new ApiError(404, `${entityLabel} tidak ditemukan.`);

      const item = await dbModel.update({ where: { id }, data: updateData(req.body) });

      await writeAuditLog({
        userId: req.user?.id,
        aksi: "UPDATE",
        entitas: entityLabel,
        referensi: String(id),
        detail: item.nama || item.kode || "",
        ip: req.ip,
      });

      return success(res, item, `${entityLabel} berhasil diperbarui.`);
    }),

    remove: asyncHandler(async (req: Request, res: Response) => {
      const id = parseInt(req.params.id, 10);
      const dbModel = prisma[model] as any;
      const existing = await dbModel.findUnique({ where: { id } });
      if (!existing) throw new ApiError(404, `${entityLabel} tidak ditemukan.`);

      await dbModel.delete({ where: { id } });

      await writeAuditLog({
        userId: req.user?.id,
        aksi: "DELETE",
        entitas: entityLabel,
        referensi: String(id),
        detail: existing.nama || existing.kode || "",
        ip: req.ip,
      });

      return success(res, null, `${entityLabel} berhasil dihapus.`);
    }),

    toggleStatus: asyncHandler(async (req: Request, res: Response) => {
      const id = parseInt(req.params.id, 10);
      const dbModel = prisma[model] as any;
      const existing = await dbModel.findUnique({ where: { id } });
      if (!existing) throw new ApiError(404, `${entityLabel} tidak ditemukan.`);

      let nextStatus: unknown;
      if (typeof existing.status === "boolean") {
        nextStatus = !existing.status;
      } else {
        nextStatus = existing.status === "AKTIF" ? "NONAKTIF" : "AKTIF";
      }

      const item = await dbModel.update({ where: { id }, data: { status: nextStatus } });
      return success(res, item, `Status ${entityLabel.toLowerCase()} berhasil diperbarui.`);
    }),
  };
}
