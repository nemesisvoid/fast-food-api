// Seeds categories, customizations and menu items, uploading menu images to R2.
//
//   npm run seed           add what's missing; menus that already exist (by name) keep their images
//   npm run seed -- --reset wipe menus, categories, customizations (and their R2 images) first
import mongoose from 'mongoose';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { DeleteObjectsCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import connectDB from '../db/mongodb.ts';
import s3 from '../config/r2-storage.ts';
import { R2_BUCKET, R2_PUBLIC_URL } from '../config/env.ts';
import Menu from '../models/menu.model.ts';
import Category from '../models/category.model.ts';
import MenuCustomization from '../models/menu.customization.model.ts';
import MenuCustomizationOption from '../models/menu.customization.option.model.ts';
import { categories, customizations, menus } from './data.ts';

const IMAGES_DIR = new URL('./images/', import.meta.url);

const uploadImage = async (fileName: string, menuName: string, menuId: string) => {
  const key = `menu-images/${menuName.split(' ').join('-')}-${menuId}/${randomUUID()}-${fileName}`;
  await s3.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: await readFile(new URL(fileName, IMAGES_DIR)),
      ContentType: 'image/png',
    }),
  );
  return `${R2_PUBLIC_URL}/${key}`;
};

const reset = async () => {
  const prefix = `${R2_PUBLIC_URL}/`;
  const keys = (await Menu.find({}, 'images'))
    .flatMap(menu => menu.images)
    .filter(url => url.startsWith(prefix))
    .map(url => url.slice(prefix.length));

  // DeleteObjects takes at most 1000 keys per request.
  for (let i = 0; i < keys.length; i += 1000) {
    await s3.send(
      new DeleteObjectsCommand({
        Bucket: R2_BUCKET,
        Delete: { Objects: keys.slice(i, i + 1000).map(Key => ({ Key })) },
      }),
    );
  }

  await Promise.all([
    Menu.deleteMany({}),
    Category.deleteMany({}),
    MenuCustomization.deleteMany({}),
    MenuCustomizationOption.deleteMany({}),
  ]);
  console.log(`Cleared collections and ${keys.length} image(s) from R2.`);
};

const seed = async () => {
  await connectDB();
  await Promise.all([Category.syncIndexes(), MenuCustomization.syncIndexes(), MenuCustomizationOption.syncIndexes()]);

  if (process.argv.includes('--reset')) await reset();

  const categoryIds = new Map<string, mongoose.Types.ObjectId>();
  for (const cat of categories) {
    const doc = await Category.findOneAndUpdate({ name: cat.name }, cat, { upsert: true, returnDocument: 'after', runValidators: true });
    categoryIds.set(cat.name, doc._id);
  }
  console.log(`Categories: ${categoryIds.size}`);

  const customizationIds = new Map<string, mongoose.Types.ObjectId>();
  for (const cus of customizations) {
    const doc = await MenuCustomization.findOneAndUpdate({ name: cus.name, customType: cus.customType }, cus, {
      upsert: true,
      returnDocument: 'after',
      runValidators: true,
    });
    customizationIds.set(cus.name, doc._id);
  }
  console.log(`Customizations: ${customizationIds.size}`);

  for (const item of menus) {
    const categoryId = categoryIds.get(item.category);
    if (!categoryId) throw new Error(`Unknown category "${item.category}" for ${item.name}`);

    const fields = {
      name: item.name,
      description: item.description,
      price: item.price,
      rating: item.rating,
      calories: item.calories,
      ingredients: item.ingredients,
      category: categoryId,
    };

    let menu = await Menu.findOne({ name: item.name });
    if (menu) {
      menu.set(fields);
      await menu.save();
      console.log(`  updated  ${item.name}`);
    } else {
      menu = new Menu({ ...fields, images: ['pending'] });
      await menu.validate(); // fail before uploading anything
      menu.images = [await uploadImage(item.image, item.name, String(menu._id))];
      await menu.save();
      console.log(`  created  ${item.name}`);
    }

    for (const cusName of item.customizations) {
      const customizationId = customizationIds.get(cusName);
      if (!customizationId) throw new Error(`Unknown customization "${cusName}" for ${item.name}`);
      await MenuCustomizationOption.updateOne(
        { menu: menu._id, customization: customizationId },
        { menu: menu._id, customization: customizationId },
        { upsert: true },
      );
    }
  }

  console.log(`Menus: ${menus.length}\n✅ Seeding complete.`);
};

try {
  await seed();
} catch (error) {
  console.error('❌ Seeding failed:', error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
