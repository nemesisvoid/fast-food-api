import mongoose from 'mongoose';

// Join table: which customizations can be applied to which menu item.
const menuCustomizationOptionSchema = new mongoose.Schema({
  menu: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Menu',
    required: true,
  },

  customization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MenuCustomization',
    required: true,
  },
});

menuCustomizationOptionSchema.index({ menu: 1, customization: 1 }, { unique: true });

const MenuCustomizationOption = mongoose.model('MenuCustomizationOption', menuCustomizationOptionSchema);

export default MenuCustomizationOption;
