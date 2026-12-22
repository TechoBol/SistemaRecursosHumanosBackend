import { Router } from "express";
import {
  createVacationController,
  deleteVacationController,
  getAllVacationsController,
  getVacationBalanceController,
  getVacations,
  updateVacationController,
} from "../controllers/vacation.controller";
import { MODIFY_ROLES, requireRoles } from "../middleware/role.middleware";

const router = Router();

router.get("/all", getAllVacationsController);
router.get("/balance/:employeeId", getVacationBalanceController);
router.get("/employee/:employeeId", getVacations);
router.post("/employee/:employeeId", requireRoles(...MODIFY_ROLES), createVacationController);
router.put("/:id", requireRoles(...MODIFY_ROLES), updateVacationController);
router.delete("/:id", requireRoles(...MODIFY_ROLES), deleteVacationController);

export default router;
