import AppError from '../../errors/AppError';
import httpStatus from 'http-status';
import { TUser } from '../auth/auth.interface';
import { User } from '../auth/auth.model';
import QueryBuilder from '../../builder/QueryBuilder';
import { Customer } from './customer.model';
import { CustomerSearchableFields } from './customer.constant';
import { TCustomer } from './customer.interface';
import mongoose from 'mongoose';

const getAllCustomersFromDB = async (query: Record<string, unknown>) => {
  const customerQuery = new QueryBuilder(
    Customer.find().populate('userId'),
    query,
  )
    .search(CustomerSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields();

  const result = await customerQuery.modelQuery;

  const meta = await customerQuery.countTotal();
  return {
    meta,
    data: result,
  };
};

const getSingleCustomerFromDB = async (id: string) => {
  const result = await Customer.findById(id).populate('userId');
  return result;
};

const updateCustomerFromDB = async (
  id: string,
  payload: Partial<TCustomer>,
) => {
  const isCustomerExist = await Customer.findById(id);
  if (!isCustomerExist) {
    throw new AppError(httpStatus.NOT_FOUND, 'Customer is not found');
  }

  const userUpdateData: Partial<TUser> = {};
  if (payload?.name) userUpdateData.name = payload?.name;
  if (payload?.image) userUpdateData.image = payload?.image;

  if (Object.keys(userUpdateData).length > 0) {
    await User.findOneAndUpdate(
      { email: isCustomerExist.email },
      userUpdateData,
      {
        new: true,
        runValidators: true,
      },
    );
  }

  const result = await Customer.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  return result;
};

const deleteCustomerFromDB = async (id: string) => {
  const isCustomerExist = await Customer.findById(id);
  if (!isCustomerExist) {
    throw new AppError(httpStatus.NOT_FOUND, 'Customer is not found');
  }

  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    await User.findOneAndDelete({ email: isCustomerExist.email }, { session });
    const result = await Customer.findByIdAndDelete(id, {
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

export const CustomerService = {
  getAllCustomersFromDB,
  getSingleCustomerFromDB,
  updateCustomerFromDB,
  deleteCustomerFromDB,
};
