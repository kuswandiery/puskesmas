import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { Prisma, Role, UserStatus } from "@prisma/client";
import prisma from "../config/prisma";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/response";
import { getPagination, buildSearch } from "../utils/pagination";
import { writeAuditLog } from "../utils/audit";

const ROLES = Object.values(Role);

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, skip } = getPagination(req.query);
  const searchWhere = buildSearch(req.query.search, ["username", "nama", "email"]);
  const roleFilter = req.query.role ? { role: req.query.role as Role } : {};
  const where = { ...searchWhere, ...roleFilter };

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where: where as Prisma.UserWhereInput,
      orderBy: { id: "desc" },
      skip,
      take: pageSize,
      select: {
        id: true,
        username: true,
        email: true,
        nama: true,
        role: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
        tenagaMedis: { select: { id: true, nama: true } },
      },
    }),
    prisma.user.count({ where: where as Prisma.UserWhereInput }),
  ]);

  return success(res, { items, total, page, pageSize });
});

export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const { username, email, nama, role, password } = req.body;

  if (!username || !nama || !role || !password) {
    throw new ApiError(400, "Username, nama, role, dan password wajib diisi.");
  }
  if (!ROLES.includes(role as Role)) {
    throw new ApiError(400, "Role tidak valid.");
  }
  if (String(password).length < 6) {
    throw new ApiError(400, "Password minimal 6 karakter.");
  }

  const exists = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
  });
  if (exists) {
    throw new ApiError(409, "Username atau email sudah digunakan.");
  }

  const passwordHash = await bcrypt.hash(String(password), 10);

  const user = await prisma.user.create({
    data: {
      username,
      email: email || null,
      nama,
      role: role as Role,
      passwordHash,
      status: "AKTIF" as UserStatus,
    },
    select: { id: true, username: true, email: true, nama: true, role: true, status: true },
  });

  await writeAuditLog({
    userId: req.user!.id,
    aksi: "USER_CREATE",
    entitas: "User",
    referensi: String(user.id),
    detail: `Membuat user ${username}`,
    ip: req.ip,
  });

  return success(res, user, "Pengguna berhasil dibuat.", 201);
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { nama, email, role, status } = req.body;

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new ApiError(404, "Pengguna tidak ditemukan.");

  if (req.user!.id === id) {
    if (status === "NONAKTIF") {
      throw new ApiError(400, "Tidak dapat menonaktifkan akun sendiri.");
    }
    if (role && role !== user.role) {
      throw new ApiError(400, "Tidak dapat mengubah role akun sendiri.");
    }
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      nama: nama ?? user.nama,
      email: email !== undefined ? email : user.email,
      role: role ? (role as Role) : user.role,
      status: status ? (status as UserStatus) : user.status,
    },
    select: { id: true, username: true, email: true, nama: true, role: true, status: true },
  });

  await writeAuditLog({
    userId: req.user!.id,
    aksi: "USER_UPDATE",
    entitas: "User",
    referensi: String(id),
    detail: `Mengubah user ${updated.username}`,
    ip: req.ip,
  });

  return success(res, updated, "Pengguna berhasil diperbarui.");
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { password } = req.body;

  if (!password || String(password).length < 6) {
    throw new ApiError(400, "Password minimal 6 karakter.");
  }

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new ApiError(404, "Pengguna tidak ditemukan.");

  const passwordHash = await bcrypt.hash(String(password), 10);
  await prisma.user.update({ where: { id }, data: { passwordHash } });

  await writeAuditLog({
    userId: req.user!.id,
    aksi: "USER_RESET_PASSWORD",
    entitas: "User",
    referensi: String(id),
    detail: `Reset password user ${user.username}`,
    ip: req.ip,
  });

  return success(res, null, "Password berhasil direset.");
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  if (req.user!.id === id) {
    throw new ApiError(400, "Tidak dapat menghapus akun sendiri.");
  }

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new ApiError(404, "Pengguna tidak ditemukan.");

  await prisma.user.update({ where: { id }, data: { status: "NONAKTIF" } });

  await writeAuditLog({
    userId: req.user!.id,
    aksi: "USER_DEACTIVATE",
    entitas: "User",
    referensi: String(id),
    detail: `Menonaktifkan user ${user.username}`,
    ip: req.ip,
  });

  return success(res, null, "Pengguna berhasil dinonaktifkan.");
});
