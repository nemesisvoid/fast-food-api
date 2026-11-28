import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../lib/utils.ts';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { JWT_SECRET } from '../config/env.ts';
import User from '../models/user.model.ts';
export const authorize = async (req: Request, res: Response, next: NextFunction) => {
  let token;

  const authHeader = req.headers['authorization'];
  console.log('auth header', authHeader);
  if (authHeader && authHeader.startsWith('Bearer')) {
    token = authHeader.split(' ')[1];
  }
  if (!token) throw new AppError('unathorized', 401);
  const decoded = jwt.verify(token, JWT_SECRET!) as JwtPayload;

  const user = await User.findById(decoded.userId).select('-password');
  if (!user) throw new AppError('unauthorized', 401);

  req.user = user;
  next();
};
