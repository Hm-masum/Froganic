import config from '../config';
import { USER_ROLE } from '../modules/auth/auth.constant';
import { User } from '../modules/auth/auth.model';


const superUser = {
  id: '0001',
  email:  config.super_admin_email,
  password: config.super_admin_pass,
  role: USER_ROLE.superAdmin,
  status: 'in-progress',
  isDeleted: false,
};

const seedSuperAdmin = async () => {
  const isSuperAdminExits = await User.findOne({ role: USER_ROLE.superAdmin });

  if (!isSuperAdminExits) {
    await User.create(superUser);
  }
};

export default seedSuperAdmin;
