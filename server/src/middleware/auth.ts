import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import prisma from "../config/prisma";
import { ApiError } from "../utils/ApiError";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: {
        id: number;
        username: string;
        role: string;
      };
    }
  }
}

export interface JwtPayload {
  id: number;
  username: string;
  role: string;
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      throw new ApiError(401, "Autentikasi diperlukan. Silakan login terlebih dahulu.");
    }

    const token = header.split(" ")[1];
    let payload: JwtPayload;
    try {
      payload = jwt.verify(token, env.jwtSecret) as JwtPayload;
    } catch {
      throw new ApiError(401, "Sesi Anda telah berakhir. Silakan login kembali.");
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, username: true, role: true, status: true },
    });

    if (!user || user.status === "NONAKTIF") {
      throw new ApiError(401, "Akun tidak aktif atau tidak ditemukan.");
    }

    req.user = { id: user.id, username: user.username, role: user.role };
    next();
  } catch (err) {
    next(err);
  }
}

export const authorize =
  (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ApiError(401, "Autentikasi diperlukan."));
    }
    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(403, "Anda tidak memiliki izin untuk mengakses fitur ini.")
      );
    }
    next();
  };
