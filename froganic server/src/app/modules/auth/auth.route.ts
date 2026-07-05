import auth from '../../middleWares/auth';
import { USER_ROLE } from './auth.constant';
import express from 'express';
import { AuthController } from './auth.controller';

const router = express.Router();

router.post('/create', AuthController.createUser);
router.post('/login', AuthController.loginUser);
router.post('/refresh-token', AuthController.refreshToken);
router.post("/forget-password", AuthController.forgotPassword);
router.post("/reset-password", AuthController.resetPassword);

router.post(
  "/change-password",
  auth(USER_ROLE.customer, USER_ROLE.admin, USER_ROLE.superAdmin),
  AuthController.changePassword
);

export const AuthRoutes = router;
