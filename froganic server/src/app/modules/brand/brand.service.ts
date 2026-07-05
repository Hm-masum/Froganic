import AppError from '../../errors/AppError';
import httpStatus from 'http-status';
import { Brand } from './brand.model';
import { TBrand } from './brand.interface';

const createBrandIntoDB = async (payload: TBrand) => {
  const result = await Brand.create(payload);
  return result;
};

const getAllBrandsFromDB = async () => {
  const result = await Brand.find();
  return result;
};

const getSingleBrandFromDB = async (id: string) => {
  const result = await Brand.findById(id);
  return result;
};

const updateBrandFromDB = async (id: string, payload: Partial<TBrand>) => {
  const isBrandExist = await Brand.findById(id);
  if (!isBrandExist) {
    throw new AppError(httpStatus.NOT_FOUND, 'Brand is not found');
  }

  const result = await Brand.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  return result;
};

const deleteBrandFromDB = async (id: string) => {
  const isBrandExist = await Brand.findById(id);
  if (!isBrandExist) {
    throw new AppError(httpStatus.NOT_FOUND, 'Brand is not found');
  }

  const result = await Brand.findByIdAndDelete(id, { new: true });
  return result;
};

export const BrandService = {
  createBrandIntoDB,
  getAllBrandsFromDB,
  getSingleBrandFromDB,
  updateBrandFromDB,
  deleteBrandFromDB,
};
