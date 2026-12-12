import mongoose from 'mongoose';

const menuSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Menu name is required'],
    },

    price: {
      type: Number,
      required: [true, 'price is required'],
      min: [0, 'price cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Price must be a whole number',
      },
    },

    images: {
      type: [String],
      validate: {
        validator: (arr: string[]) => arr.length > 0,
        message: 'At least one image is required',
      },
    },

    ingredients: {
      type: [String],
      // vaidate: {
      //   validator: (arr: string[]) => arr.length > 0,
      //   message: 'At least one ingredient is required',
      // },
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },

    description: { type: String, trim: true },

    calories: { type: Number, min: 0 },

    rating: { type: Number, min: 0, max: 5 },
  },
  { timestamps: true },
);

// Speeds up category/price filtering and the default "newest" sort in getAllMenu.
menuSchema.index({ category: 1, price: 1 });
menuSchema.index({ createdAt: -1 });

const Menu = mongoose.model('Menu', menuSchema);

export default Menu;
