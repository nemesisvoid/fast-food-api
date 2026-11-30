import type { Request, Response } from 'express';
import mongoose, { type SortOrder } from 'mongoose';
import { randomUUID } from 'node:crypto';
import { DeleteObjectsCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { AppError } from '../lib/app-error.ts';
import s3 from '../config/r2-storage.ts';
import { R2_BUCKET, R2_PUBLIC_URL } from '../config/env.ts';
import Menu from '../models/menu.model.ts';
import Category from '../models/category.model.ts';

// Multipart form fields arrive as strings, so accept an array, a JSON array string, or "a, b, c".
const parseIngredients = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== 'string' || !value.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.map(String);
  } catch {
    // not JSON, fall through to comma-separated
  }
  return value
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
};

const deleteFromR2 = async (keys: string[]) => {
  if (keys.length === 0) return;
  try {
    await s3.send(
      new DeleteObjectsCommand({
        Bucket: R2_BUCKET,
        Delete: { Objects: keys.map(Key => ({ Key })) },
      }),
    );
  } catch (cleanupError) {
    console.error('Failed to clean up uploaded images:', keys, cleanupError);
  }
};

export const createMenu = async (req: Request, res: Response) => {
  if (req.user?.role !== 'admin') throw new AppError('You do not have permission to do this', 403);

  const { name, price, category, ingredients } = req.body ?? {};

  if (!name || price === undefined || price === '') {
    throw new AppError('Name and price are required', 400);
  }

  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  if (files.length === 0) throw new AppError('At least one image is required', 400);

  if (category) {
    const categoryExists = await Category.exists({ _id: category });
    if (!categoryExists) throw new AppError('Category not found', 400);
  }

  const menu = new Menu({
    name: String(name).trim(),
    price: Number(price),
    category: category || null,
    ingredients: parseIngredients(ingredients),
    images: ['pending'], // placeholder so validation passes before uploading
  });

  // Fail on bad input before anything is uploaded.
  await menu.validate();

  const uploadedKeys: string[] = [];

  try {
    const results = await Promise.allSettled(
      files.map(async file => {
        const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
        const key = `menu-images/${menu.name.split(' ').join('-')}-${menu._id}/${randomUUID()}-${safeName}`;

        await s3.send(
          new PutObjectCommand({
            Bucket: R2_BUCKET,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
          }),
        );

        uploadedKeys.push(key);
        return `${R2_PUBLIC_URL}/${key}`;
      }),
    );

    const failed = results.find(r => r.status === 'rejected');
    if (failed) throw failed.reason;

    menu.images = results.map(r => (r as PromiseFulfilledResult<string>).value);
    await menu.save();
  } catch (error) {
    await deleteFromR2(uploadedKeys);
    throw error;
  }

  res.status(201).json({
    success: true,
    message: 'Menu created successfully',
    data: {
      menu,
    },
  });
};

const SORT_OPTIONS: Record<string, Record<string, SortOrder>> = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  'price-asc': { price: 1, _id: 1 },
  'price-desc': { price: -1, _id: -1 },
  name: { name: 1, _id: 1 },
};

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Query values can be arrays (?a=1&a=2), so only accept a single non-empty string.
const queryString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() ? value.trim() : undefined;

const queryNumber = (value: unknown, name: string): number | undefined => {
  const text = queryString(value);
  if (text === undefined) return undefined;
  const num = Number(text);
  if (!Number.isFinite(num)) throw new AppError(`${name} must be a number`, 400);
  return num;
};

export const getAllMenu = async (req: Request, res: Response) => {
  const search = queryString(req.query.search);
  const category = queryString(req.query.category);
  const minPrice = queryNumber(req.query.minPrice, 'minPrice');
  const maxPrice = queryNumber(req.query.maxPrice, 'maxPrice');
  const sort = queryString(req.query.sort) ?? 'newest';
  const page = Math.max(1, Math.floor(queryNumber(req.query.page, 'page') ?? 1));
  const limit = Math.min(50, Math.max(1, Math.floor(queryNumber(req.query.limit, 'limit') ?? 20)));

  const filter: Record<string, unknown> = {};

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { ingredients: pattern }];
  }

  if (category === 'uncategorized') {
    filter.category = null;
  } else if (category) {
    if (!mongoose.isValidObjectId(category)) throw new AppError('Invalid category id', 400);
    filter.category = category;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {
      ...(minPrice !== undefined && { $gte: minPrice }),
      ...(maxPrice !== undefined && { $lte: maxPrice }),
    };
  }

  const sortBy = SORT_OPTIONS[sort];
  if (!sortBy) {
    throw new AppError(`sort must be one of: ${Object.keys(SORT_OPTIONS).join(', ')}`, 400);
  }

  const [menus, total] = await Promise.all([
    Menu.find(filter)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('category', 'name'),
    Menu.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: { menus },
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

export const getMenu = async (req: Request, res: Response) => {
  const menuId = req.params.id;

  const menu = await Menu.findById(menuId);
  if (!menu) throw new AppError('Menu not found', 404);

  res.status(200).json({
    success: true,
    data: {
      menu,
    },
  });
};

export const deleteMenu = async (req: Request, res: Response) => {
  if (req.user?.role !== 'admin') throw new AppError('You do not have the permission to do this', 403);

  const menu = await Menu.findByIdAndDelete(req.params.id);
  if (!menu) throw new AppError('Menu not found', 404);

  // Images are stored as `${R2_PUBLIC_URL}/${key}`, so strip the prefix to get the R2 key back.
  const prefix = `${R2_PUBLIC_URL}/`;
  const keys = menu.images.filter(url => url.startsWith(prefix)).map(url => url.slice(prefix.length));
  await deleteFromR2(keys);

  res.status(200).json({
    success: true,
    message: 'Menu deleted successfully',
  });
};
