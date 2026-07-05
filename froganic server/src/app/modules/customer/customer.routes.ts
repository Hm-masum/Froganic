import express from 'express';
import { USER_ROLE } from '../auth/auth.constant';
import { CustomerController } from './customer.controller';
import auth from '../../middleWares/auth';

const router = express.Router();

router.get('/', CustomerController.getAllCustomers);
router.get('/:id', CustomerController.getSingleCustomer);
router.delete('/:id',auth(USER_ROLE.admin, USER_ROLE.customer), CustomerController.deleteCustomer);
router.patch('/:id', auth(USER_ROLE.customer), CustomerController.updateCustomer);

export const CustomerRoutes = router;
