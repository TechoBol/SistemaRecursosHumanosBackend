import { Router } from "express";
import {
  createBranch,
  deleteBranch,
  getBranchById,
  getBranches,
  updateBranch,
} from "../controllers/branch.controller";
import { MODIFY_ROLES, requireRoles } from "../middleware/role.middleware";

const router = Router();

router.get("/get-branches", getBranches);
router.get("/get-branch/:id", getBranchById);
router.post("/create-branch", requireRoles(...MODIFY_ROLES), createBranch);
router.put("/update-branch/:id", requireRoles(...MODIFY_ROLES), updateBranch);
router.delete("/delete-branch/:id", requireRoles(...MODIFY_ROLES), deleteBranch);

export default router;
