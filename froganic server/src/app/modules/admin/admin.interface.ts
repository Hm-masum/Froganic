import { Types } from 'mongoose';

export type TAdmin = {
  userId: Types.ObjectId;
  name:string
  email:string
  image:string
  phone?: string;
  gender?: 'Male' | 'Female';
  dateOfBirth?: string;
  address?: string;
};
