import AppError from '../../errors/AppError';
import httpStatus from 'http-status';
import { Admin } from './admin.model';
import { TAdmin } from './admin.interface';
import { TUser } from '../auth/auth.interface';
import { User } from '../auth/auth.model';
import QueryBuilder from '../../builder/QueryBuilder';
import { AdminSearchableFields } from './admin.constant';
import mongoose from 'mongoose';

const getAllAdminsFromDB = async (query: Record<string, unknown>) => {
  const adminQuery = new QueryBuilder(Admin.find().populate('userId'), query)
    .search(AdminSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields();

  const result = await adminQuery.modelQuery;

  const meta = await adminQuery.countTotal();
  return {
    meta,
    data: result,
  };
};

const getSingleAdminFromDB = async (id: string) => {
  const result = await Admin.findById(id).populate('userId');
  return result;
};

const updateAdminFromDB = async (id: string, payload: Partial<TAdmin>) => {
  const isAdminExist = await Admin.findById(id);
  if (!isAdminExist) {
    throw new AppError(httpStatus.NOT_FOUND, 'Admin is not found');
  }

  const userUpdateData: Partial<TUser> = {};
  if (payload?.name) userUpdateData.name = payload?.name;
  if (payload?.image) userUpdateData.image = payload?.image;

  if (Object.keys(userUpdateData).length > 0) {
    await User.findOneAndUpdate({ email: isAdminExist.email }, userUpdateData, {
      new: true,
      runValidators: true,
    });
  }

  const result = await Admin.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  return result;
};

const deleteAdminFromDB = async (id: string) => {
  const isAdminExist = await Admin.findById(id);
  if (!isAdminExist) {
    throw new AppError(httpStatus.NOT_FOUND, 'Admin is not found');
  }

  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    await User.findOneAndDelete({ email: isAdminExist.email }, { session });
    const result = await Admin.findByIdAndDelete(id, {
      session,
    });
    await session.commitTransaction();
    return result;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};

export const AdminService = {
  getAllAdminsFromDB,
  getSingleAdminFromDB,
  updateAdminFromDB,
  deleteAdminFromDB,
};
