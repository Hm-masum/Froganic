/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from 'http-status';
import AppError from '../../errors/AppError';
import config from '../../config';
import jwt, { JwtPayload, Secret } from 'jsonwebtoken';
import { Admin } from '../admin/admin.model';
import { TLoginUser } from './auth.interface';
import { User } from './auth.model';
import { createToken, verifyToken } from './auth.utils';
import bcrypt from 'bcrypt';
import emailSender from './emailSender';
import mongoose from 'mongoose';
import { Customer } from '../customer/customer.model';

const createUser = async (payload:any)=>{
  const existingUser = await User.findOne({ email: payload.email });
  if(existingUser){
    throw new AppError(httpStatus.CONFLICT, 'User already exists');
  }

  const session = await mongoose.startSession();
  try{
    session.startTransaction();
    
    const userData = {
      name: payload.name,
      email: payload.email,
      image: payload.image,
      password: payload.password,
      role: payload.role,
    }

    const user = await User.create([userData], { session });
    
     const profileData = {
      userId: user[0]._id,
      name: payload.name,
      email: payload.email,
      image: payload.image,
      phone: payload.phone,
      gender: payload.gender,
      dateOfBirth: payload.dateOfBirth,
      address: payload.address,
    };

    let result;
    if(payload.role === 'customer'){
      result = await Customer.create([profileData], { session });
    }
    else if(payload.role === 'admin'){
      result = await Admin.create([profileData], { session });
    }

    await session.commitTransaction();

    return result;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
}

const loginUser = async (payload: TLoginUser) => {
  const user = await User.findOne({ email: payload.email }).select('+password');
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, 'This user is not Found! ');
  }

  const matchedPassword = await User.isPasswordMatched(
    payload?.password,
    user?.password,
  );
  if (!matchedPassword) {
    throw new AppError(httpStatus.FORBIDDEN, 'Password do not matched! ');
  }

  const jwtPayload = {
    id: user?._id,
    name: user?.name,
    image: user?.image,
    email: user?.email,
    role: user.role,
  };

  const accessToken = createToken(
    jwtPayload,
    config.jwt_access_secret as string,
    config.jwt_access_expires_in as string,
  );

  const refreshToken = createToken(
    jwtPayload,
    config.jwt_refresh_secret as string,
    config.jwt_refresh_expires_in as string,
  );

  return {
    accessToken,
    refreshToken,
  };
};

const refreshToken = async (token: string) => {
  const decoded = jwt.verify(
    token,
    config.jwt_refresh_secret as string,
  ) as JwtPayload;

  const { email } = decoded;

  const user = await User.findOne({ email });
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, 'This user is not Found! ');
  }

  const jwtPayload = {
    id: user?.id,
    name: user?.name,
    image: user?.image,
    email: user?.email,
    role: user.role,
  };

  const accessToken = createToken(
    jwtPayload,
    config.jwt_access_secret as string,
    config.jwt_access_expires_in as string,
  );

  return { accessToken };
};

const changePassword = async (email: string, payload: any) => {
  const userData = await User.findOne({ email }).select('+password');

  if (!userData) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }

  const isCorrectPassword: boolean = await bcrypt.compare(
    payload.oldPassword,
    userData.password,
  );

  if (!isCorrectPassword) {
    throw new Error('Password is incorrect');
  }

  const hashedPassword: string = await bcrypt.hash(payload.newPassword, 12);

  await User.findByIdAndUpdate(
    userData?.id,
    { password: hashedPassword },
    { new: true },
  );

  return {
    message: 'password changed successfully',
  };
};

const forgotPassword = async (payload: { email: string }) => {
  const userData = await User.findOne({ email: payload.email }).select(
    '+password',
  );

  if (!userData) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found');
  }

  const resetPassToken = createToken(
    { email: userData.email, role: userData.role },
    config.jwt_reset_secret as string,
    config.jwt_reset_expires_in as string,
  );

  const resetPassLink =
    config.reset_pass_link + `?userId=${userData.id}&token=${resetPassToken}`;

  await emailSender(
    userData.email,
    `<div>
        <p>Dear user,</p>
        <p>Your password reset link 
          <a href=${resetPassLink}>
            <button>
               Reset Password
            </button>
          </a>
        </p>
     </div>
    `,
  );
};

const resetPassword = async (
  token: string,
  payload: { id: string; password: string },
) => {
  const userData = await User.findById(payload.id);

  const isValidToken = verifyToken(token, config.jwt_reset_secret as Secret);

  if (!isValidToken) {
    throw new AppError(httpStatus.FORBIDDEN, 'Forbidden!');
  }

  const hashedPassword = await bcrypt.hash(payload.password, 12);

  await User.findByIdAndUpdate(
    payload.id,
    { password: hashedPassword },
    { new: true },
  );
};

export const AuthServices = {
  createUser,
  loginUser,
  refreshToken,
  changePassword,
  forgotPassword,
  resetPassword,
};
