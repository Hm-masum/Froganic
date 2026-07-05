import mongoose, { Schema } from 'mongoose';
import { TBrand } from './brand.interface';

const brandSchema = new Schema<TBrand>({
  name: { type: String, required: true },
  logo:{type: String, required: true}
});

export const Brand = mongoose.model<TBrand>('Brand', brandSchema);
