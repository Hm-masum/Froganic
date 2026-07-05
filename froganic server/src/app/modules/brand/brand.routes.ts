import express from 'express';
import auth from '../../middleWares/auth';
import { USER_ROLE } from '../auth/auth.constant';
import { BrandController } from './brand.controller';

const router = express.Router();

router.get('/', BrandController.getAllBrands);
router.post('/',auth(USER_ROLE.admin), BrandController.createBrand);
router.delete('/:id',auth(USER_ROLE.admin), BrandController.deleteBrand);
router.patch('/:id', auth(USER_ROLE.admin), BrandController.updateBrand);

export const BrandRoutes = router;
