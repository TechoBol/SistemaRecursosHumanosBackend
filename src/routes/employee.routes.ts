import { Router } from "express";
import {
  createEmployee,
  deleteEmployee,
  getContractChanges,
  getContractChangesSummary,
  getEmployeeById,
  getEmployees,
  updateEmployee,
} from "../controllers/employee.controller";
import { MODIFY_ROLES, requireRoles } from "../middleware/role.middleware";

const router = Router();

router.get("/get-employees", getEmployees);
router.get("/get-contract-changes", getContractChanges);
router.get("/get-contract-changes-summary", getContractChangesSummary);
router.get("/get-employee/:id", getEmployeeById);
router.post("/create-employee", requireRoles(...MODIFY_ROLES), createEmployee);
router.put("/update-employee/:id", requireRoles(...MODIFY_ROLES), updateEmployee);
router.delete("/delete-employee/:id", requireRoles(...MODIFY_ROLES), deleteEmployee);

export default router;
