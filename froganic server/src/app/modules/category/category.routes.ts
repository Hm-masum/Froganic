import express from 'express';
import auth from '../../middleWares/auth';
import { USER_ROLE } from '../auth/auth.constant';
import { CategoryController } from './category.controller';


const router = express.Router();

router.get('/', CategoryController.getAllCategorys);
router.post('/',auth(USER_ROLE.admin), CategoryController.createCategory);
router.delete('/:id',auth(USER_ROLE.admin), CategoryController.deleteCategory);
router.patch('/:id', auth(USER_ROLE.admin), CategoryController.updateCategory);

export const CategoryRoutes = router;
