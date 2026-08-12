import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/response";
import { writeAuditLog } from "../utils/audit";

function signToken(payload: { id: number; username: string; role: string }) {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
}

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { username, password } = req.body;

  if (!username || !password) {
    throw new ApiError(400, "Username dan password wajib diisi.");
  }

  const user = await prisma.user.findUnique({ where: { username } });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, "Username atau password salah.");
  }

  if (user.status !== "AKTIF") {
    throw new ApiError(403, "Akun Anda nonaktif. Hubungi administrator.");
  }

  const payload = { id: user.id, username: user.username, role: user.role };
  const token = signToken(payload);

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  await writeAuditLog({
    userId: user.id,
    aksi: "LOGIN",
    entitas: "User",
    referensi: String(user.id),
    ip: req.ip,
  });

  return success(
    res,
    {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        nama: user.nama,
        role: user.role,
      },
    },
    "Login berhasil."
  );
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      id: true,
      username: true,
      email: true,
      nama: true,
      role: true,
      status: true,
      lastLoginAt: true,
      tenagaMedis: { select: { id: true, nama: true, profesi: true, poliId: true } },
    },
  });
  return success(res, user);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (req.user) {
    await writeAuditLog({
      userId: req.user.id,
      aksi: "LOGOUT",
      entitas: "User",
      referensi: String(req.user.id),
      ip: req.ip,
    });
  }
  return success(res, null, "Logout berhasil.");
});
