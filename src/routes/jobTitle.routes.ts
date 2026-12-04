import { Router } from "express";
import {
  createJobTitle,
  deleteJobTitle,
  getJobTitleById,
  getJobTitles,
  updateJobTitle,
} from "../controllers/jobTitle.controller";
import { MODIFY_ROLES, requireRoles } from "../middleware/role.middleware";

const router = Router();

router.get("/get-job-titles", getJobTitles);
router.get("/get-job-title/:id", getJobTitleById);
router.post("/create-job-title", requireRoles(...MODIFY_ROLES), createJobTitle);
router.put("/update-job-title/:id", requireRoles(...MODIFY_ROLES), updateJobTitle);
router.delete("/delete-job-title/:id", requireRoles(...MODIFY_ROLES), deleteJobTitle);

export default router;
