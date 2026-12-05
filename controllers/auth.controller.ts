import mongoose from 'mongoose';
import type { Request, Response, NextFunction } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';

import bcrypt from 'bcrypt';

import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/env.ts';
import { AppError } from '../lib/app-error.ts';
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

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) throw new AppError('Email and Password is required', 400);

  const user = await User.findOne({ email }).select('+password');

  if (!user) throw new AppError('Invalid login credentials', 400);

  const isPasswordMatch = await bcrypt.compare(password, user.password as string);

  if (!isPasswordMatch) throw new AppError('Invalid login credentials', 400);

  const token = jwt.sign({ userId: user._id }, JWT_SECRET as string, { expiresIn: JWT_EXPIRES_IN as SignOptions['expiresIn'] });
  res.status(200).json({
    success: true,
    message: 'logged in successfully',
    data: {
      // Only the basics; the full profile comes from GET /users/me.
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
      token,
    },
  });
};
