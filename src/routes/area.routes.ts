import { Router } from "express";
import {
  createArea,
  deleteArea,
  getAreaById,
  getAreas,
  updateArea,
} from "../controllers/area.controller";
import { MODIFY_ROLES, requireRoles } from "../middleware/role.middleware";

const router = Router();

router.get("/get-areas", getAreas);
router.get("/get-area/:id", getAreaById);
router.post("/create-area", requireRoles(...MODIFY_ROLES), createArea);
router.put("/update-area/:id", requireRoles(...MODIFY_ROLES), updateArea);
router.delete("/delete-area/:id", requireRoles(...MODIFY_ROLES), deleteArea);

export default router;
