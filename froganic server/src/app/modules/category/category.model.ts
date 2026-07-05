import mongoose, { Schema } from 'mongoose';
import { TCategory } from './category.interface';


const categorySchema = new Schema<TCategory>({
  name: { type: String, required: true },
  icon:{type: String, required: true}
});

export const Category = mongoose.model<TCategory>('Category', categorySchema);
