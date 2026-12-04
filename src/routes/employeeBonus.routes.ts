import { Router } from "express";
import {
  createBonusController,
  deleteBonusController,
  getBonuses,
  updateBonusController,
} from "../controllers/employeeBonus.controller";
import { MODIFY_ROLES, requireRoles } from "../middleware/role.middleware";

const router = Router();

router.get("/get-bonuses/:employeeId", getBonuses);
router.post("/create-bonus/:employeeId", requireRoles(...MODIFY_ROLES), createBonusController);
router.put("/update-bonus/:id", requireRoles(...MODIFY_ROLES), updateBonusController);
router.delete("/delete-bonus/:id", requireRoles(...MODIFY_ROLES), deleteBonusController);

export default router;
