import express from 'express';
import auth from '../../middleWares/auth';
import { AdminController } from './admin.controller';
import { USER_ROLE } from '../auth/auth.constant';

const router = express.Router();

router.get('/', AdminController.getAllAdmins);
router.get('/:id', AdminController.getSingleAdmin);
router.delete('/:id',auth(USER_ROLE.admin,USER_ROLE.superAdmin), AdminController.deleteAdmin);
router.patch('/:id', auth(USER_ROLE.admin,USER_ROLE.superAdmin), AdminController.updateAdmin);

export const AdminRoutes = router;
