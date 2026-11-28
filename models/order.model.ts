import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  menu: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Menu',
    required: true,
  },

  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
});

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr: unknown[]) => arr.length > 0,
        message: 'Order must contain at least one item',
      },
    },

    totalAmount: { type: Number, required: true, min: 0 },

    phone: {
      type: String,
      required: [true, 'Phone number is required'],
    },

    address: {
      type: String,
      required: [true, 'address is required'],
    },

    status: {
      type: String,
      enum: ['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'pending',
    },

    paymentMethod: {
      type: String,
      enum: ['paystack', 'pay-on-delivery'],
      required: [true, 'choose a payment method'],
    },

    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },

    paymentReference: { type: String, unique: true, sparse: true }, // Paystack reference
  },
  { timestamps: true },
);

const Order = mongoose.model('Order', orderSchema);

export default Order;
