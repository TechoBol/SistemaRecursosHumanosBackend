import { Router } from "express";
import {
  createAdvanceController,
  deleteAdvanceController,
  getAllAdvancesController,
  getAdvances,
  updateAdvanceController,
} from "../controllers/employeeAdvance.controller";
import { MODIFY_ROLES, requireRoles } from "../middleware/role.middleware";

const router = Router();

router.get("/all-advances", getAllAdvancesController);
router.get("/get-advances/:employeeId", getAdvances);
router.post("/create-advance/:employeeId", requireRoles(...MODIFY_ROLES), createAdvanceController);
router.put("/update-advance/:id", requireRoles(...MODIFY_ROLES), updateAdvanceController);
router.delete("/delete-advance/:id", requireRoles(...MODIFY_ROLES), deleteAdvanceController);

export default router;
