import mongoose from 'mongoose';
import type { Request, Response, NextFunction } from 'express';
import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';

import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/env.ts';
import { AppError } from '../lib/utils.ts';
import User from '../models/user.model.ts';

export const signUp = async (req: Request, res: Response, next: NextFunction) => {
  let session;

  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      throw new AppError('name, email and password is required', 400);
    }
    session = await mongoose.startSession();
    session.startTransaction();

    const existingUser = await User.findOne({ email }).session(session);
    if (existingUser) throw new AppError('user already exists', 409);

    // const hashPassword = await bcrypt.hash()

    const newUser = await User.create([{ name, email, password }], { session });
    const token = jwt.sign({ userId: newUser[0]._id }, JWT_SECRET as string, { expiresIn: JWT_EXPIRES_IN as SignOptions['expiresIn'] });

    await session.commitTransaction();
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        user: newUser[0],
        token,
      },
    });
  } catch (error) {
    if (session?.inTransaction()) {
      await session.abortTransaction();
    }
    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};
