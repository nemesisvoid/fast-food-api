import type { Request, Response } from 'express';
import User from '../models/user.model.ts';
import { AppError } from '../lib/app-error.ts';
import bcrypt from 'bcrypt';

const PROFILE_FIELDS = ['name', 'phone', 'address', 'country', 'avatar'] as const;

// The signed-in user's own profile. `authorize` has already loaded them into `req.user`.
export const getMe = async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('unauthorized', 401);

  res.status(200).json({
    success: true,
    data: req.user,
  });
};

export const getUser = async (req: Request, res: Response) => {
  const isOwner = req.user?._id.toString() === req.params.id;
  if (!isOwner && req.user?.role !== 'admin') {
    throw new AppError('you can only view your own account', 403);
  }

  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);

  res.status(200).json({
    success: true,
    data: user,
  });
};

export const updateUser = async (req: Request, res: Response) => {
  const isOwner = req.user?._id.toString() === req.params.id;
  if (!isOwner && req?.user?.role !== 'admin') {
    throw new AppError('you can only update your own account', 403);
  }

  const updates: Record<string, unknown> = {};

  for (const field of PROFILE_FIELDS) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError('No valid field to update', 400);
  }

  const updatedUser = await User.findByIdAndUpdate(req.params.id, updates, {
    returnDocument: 'after',
    runValidators: true,
  });

  if (!updatedUser) throw new AppError('User not found', 404);

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: {
      user: updatedUser,
    },
  });
};

export const changePassword = async (req: Request, res: Response) => {
  // const isOwner = req.user?._id.toString() === req.params.id;

  // if (!isOwner) throw new AppError('unautorized', 401);
  const { currentPassword, newPassword } = req.body ?? {};

  if (!currentPassword || !newPassword) throw new AppError('current and new passowrd is required', 400);

  const user = await User.findById(req.user?._id).select('+password');

  if (!user) throw new AppError('User not found', 404);

  const passwordMatch = await bcrypt.compare(currentPassword, user.password as string);

  if (!passwordMatch) throw new AppError('Current password is incorrect', 400);

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updateed successfully',
  });
};
