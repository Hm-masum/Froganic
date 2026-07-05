import mongoose, { Schema } from 'mongoose';
import { TAdmin } from './admin.interface';

const adminSchema = new Schema<TAdmin>({
  userId: {
    type: Schema.Types.ObjectId,
    required: [true, 'userId is required'],
    unique: true,
    ref: 'User',
  },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  image: { type: String, required: true },
  address: { type: String, required: true },
  dateOfBirth: { type: String, required: true },
  gender: { type: String, enum: ['Male', 'Female'] },
});

export const Admin = mongoose.model<TAdmin>('Admin', adminSchema);
