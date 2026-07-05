import QueryBuilder from "../../builder/QueryBuilder";
import { Admin } from "../admin/admin.model";
import { User } from "../auth/auth.model";
import { Customer } from "../customer/customer.model";
import { UserSearchableFields } from "./user.constant";

const getAllUsersFromDB = async (query: Record<string, unknown>) => {
  const userQuery = new QueryBuilder(
    User.find(),
    query,
  )
    .search(UserSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields();

  const result = await userQuery.modelQuery;

  const meta = await userQuery.countTotal();
  return {
    meta,
    data: result,
  };
};

const getMe = async (userId: string, role: string) => {
  let result = null;

  if (role === 'customer') {
    result = await Customer.findOne({ userId: userId }).populate('userId');
  }

  if (role === 'admin') {
    result = await Admin.findOne({ userId: userId }).populate('userId');
  }

  if (role === 'superAdmin') {
    result = await Admin.findOne({ userId: userId }).populate('userId');
  }

  return result;
};

export const UserServices = {
    getAllUsersFromDB,
    getMe,
}