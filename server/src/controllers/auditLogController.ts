import { Request, Response } from "express";
import prisma from "../config/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/response";
import { getPagination, buildSearch } from "../utils/pagination";

export const listAuditLogs = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip } = getPagination(req.query);
  const searchWhere = buildSearch(req.query.search, ["aksi", "entitas", "referensi", "detail", "ip"]);

  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where: searchWhere,
      orderBy: { id: "desc" },
      skip,
      take: pageSize,
      include: { user: { select: { id: true, username: true, nama: true } } },
    }),
    prisma.auditLog.count({ where: searchWhere }),
  ]);

  return success(res, { items, total, page, pageSize });
});
