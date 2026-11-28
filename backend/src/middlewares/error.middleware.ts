import { Request, Response, NextFunction } from 'express';
import { ResponseHelper } from '../common/response.util';

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Lỗi máy chủ nội bộ (Internal Server Error)';

  console.error(`[Error Handler] ${req.method} ${req.url} - Status: ${statusCode} - Message:`, err);

  return ResponseHelper.error(res, message, statusCode, process.env.NODE_ENV === 'development' ? err.stack : undefined);
};

