import express from "express";
import auth from "../../middleWares/auth";
import { MetaController } from "./meta.controller";
import { USER_ROLE } from "../auth/auth.constant";

const router = express.Router();

router.get(
  "/",
  auth(USER_ROLE.admin, USER_ROLE.customer ,USER_ROLE.superAdmin),
  MetaController.fetchDashboardMetaData
);
export const MetaRoutes = router;