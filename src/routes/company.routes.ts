import { Router } from "express";
import {
  createCompany,
  deleteCompany,
  getCompanyById,
  getCompanies,
  updateCompany,
} from "../controllers/company.controller";
import { MODIFY_ROLES, requireRoles } from "../middleware/role.middleware";

const router = Router();

router.get("/get-companies", getCompanies);
router.get("/get-company/:id", getCompanyById);
router.post("/create-company", requireRoles(...MODIFY_ROLES), createCompany);
router.put("/update-company/:id", requireRoles(...MODIFY_ROLES), updateCompany);
router.delete("/delete-company/:id", requireRoles(...MODIFY_ROLES), deleteCompany);

export default router;
