import mongoose from 'mongoose';
import { AppError } from '../lib/app-error.ts';
import jwt from 'jsonwebtoken';

import type { Request, Response, NextFunction } from 'express';

const duplicateError = (err: unknown): boolean => typeof err === 'object' && err !== null && 'code' in err && err.code === 11000;

const errorMiddleware = async (err: unknown, req: Request, res: Response, next: NextFunction) => {
  let error: AppError;

  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    error = err;
  } else if (err instanceof mongoose.Error.CastError) {
    error = new AppError(`Resource not found with value of ${err.value}`, 400);
  } else if (err instanceof mongoose.Error.ValidationError) {
    const message = Object.values(err.errors)
      .map(val => val.message)
      .join(', ');
    error = new AppError(message, 400);
  } else if (duplicateError(err)) {
    error = new AppError('Duplicate field entered', 409);
  } else if (err instanceof jwt.JsonWebTokenError) {
    error = new AppError('Invalid or expired token', 401);
  } else {
    error = new AppError(err instanceof Error ? err.message : 'Something went wrong', 500);
  }

  res.status(error.statusCode).json({
    status: error.status,
    statusCode: error.statusCode,
    message: error.message,
  });
};

export default errorMiddleware;
