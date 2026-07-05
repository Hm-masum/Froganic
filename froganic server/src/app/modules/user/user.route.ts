import express from 'express';
import { USER_ROLE } from '../auth/auth.constant';
import auth from '../../middleWares/auth';
import { UserController } from './user.controller';

const router = express.Router();

router.get('/', UserController.getAllUsers);

router.get(
  '/me',
  auth(USER_ROLE.customer, USER_ROLE.admin, USER_ROLE.superAdmin),
  UserController.getMe,
);

export const UserRoutes = router;
