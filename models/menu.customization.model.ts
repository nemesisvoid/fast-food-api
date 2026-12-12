import mongoose from 'mongoose';

export const CUSTOMIZATION_TYPES = ['topping', 'side', 'size', 'crust', 'bread', 'spice', 'sauce'] as const;

const menuCustomizationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Customization name is required'],
    trim: true,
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

  customType: {
    type: String,
    enum: CUSTOMIZATION_TYPES,
    required: [true, 'Customization type is required'],
  },
});

menuCustomizationSchema.index({ name: 1, customType: 1 }, { unique: true });

const MenuCustomization = mongoose.model('MenuCustomization', menuCustomizationSchema);

export default MenuCustomization;
