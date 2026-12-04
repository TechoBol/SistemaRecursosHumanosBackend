import { Router } from "express";
import {
  generatePayrollsController,
  getPayrolls,
  updatePayrollController,
  finalizePayrollController,
  getEmployeeSalarySummaryController,
} from "../controllers/payroll.controller";
import { FINALIZE_ROLES, MODIFY_ROLES, requireRoles } from "../middleware/role.middleware";

const router = Router();

router.get("/", getPayrolls);
router.get("/employee/:employeeId/summary", getEmployeeSalarySummaryController);
router.put("/:id", requireRoles(...FINALIZE_ROLES), updatePayrollController);
router.post("/generate", requireRoles(...MODIFY_ROLES), generatePayrollsController);
router.post("/finalize", requireRoles(...FINALIZE_ROLES), finalizePayrollController);

export default router;
