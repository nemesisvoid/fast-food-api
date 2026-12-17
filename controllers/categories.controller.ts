import type { Request, Response } from 'express';
import Category from '../models/category.model.ts';

export const getAllCategories = async (req: Request, res: Response) => {
  const categories = await Category.find();
  console.log(categories);
  res.status(200).json({
    success: true,
    data: {
      categories,
    },
  });
};
