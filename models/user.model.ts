import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false,
    },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },

    avatar: {
      type: String,
    },

    phone: String,
    address: String,
    country: String,
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        const json = ret as { _id?: unknown; id?: string; password?: string };
        // Expose a plain string `id` so clients don't have to deal with Mongo's `_id`.
        json.id = String(json._id);
        delete json.password;
        return ret;
      },
    },
  },
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

const User = mongoose.model('User', userSchema);

export default User;
