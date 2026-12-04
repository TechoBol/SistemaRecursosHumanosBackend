import { Router } from "express";
import {
  getChristmasBonusesController,
  finalizeChristmasBonusesController,
} from "../controllers/christmasBonus.controller";
import { FINALIZE_ROLES, requireRoles } from "../middleware/role.middleware";

const router = Router();

router.get("/", getChristmasBonusesController);
router.post("/finalize", requireRoles(...FINALIZE_ROLES), finalizeChristmasBonusesController);

export default router;
