import { Response } from "express";

export const success = (
  res: Response,
  data: unknown,
  message = "OK",
  statusCode = 200
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};
