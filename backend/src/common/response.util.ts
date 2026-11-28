import { Response } from 'express';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: any;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export class ResponseHelper {
  static success<T>(
    res: Response,
    data: T,
    message: string = 'Thành công',
    statusCode: number = 200,
    meta?: ApiResponse['meta']
  ): Response {
    const payload: ApiResponse<T> = {
      success: true,
      message,
      data,
      meta,
    };
    return res.status(statusCode).json(payload);
  }

  static error(
    res: Response,
    message: string = 'Đã có lỗi xảy ra',
    statusCode: number = 500,
    errors?: any
  ): Response {
    const payload: ApiResponse = {
      success: false,
      message,
      errors,
    };
    return res.status(statusCode).json(payload);
  }
}

