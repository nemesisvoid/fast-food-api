import type multer from 'multer';

export class AppError extends Error {
  statusCode: number;
  status: 'fail' | 'error';
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.status = `${statusCode}`.toString().startsWith('4') ? 'fail' : 'error';
    Error.captureStackTrace(this, this.constructor);
  }
}

export const multerMessage = (err: multer.MulterError): string => {
  switch (err.code) {
    case 'LIMIT_FILE_SIZE':
      return 'Image is too large. Maximum size is 5MB';
    case 'LIMIT_FILE_COUNT':
    case 'LIMIT_UNEXPECTED_FILE':
      return `Too many files or unexpected field "${err.field}". Send up to 5 images as "menu-images"`;
    default:
      return err.message;
  }
};
