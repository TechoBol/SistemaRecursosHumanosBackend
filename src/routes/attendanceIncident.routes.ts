import { Router } from "express";
import {
  createIncidentController,
  deleteIncidentController,
  getAllIncidentsController,
  getIncidents,
  updateIncidentController,
} from "../controllers/attendanceIncident.controller";
import { MODIFY_ROLES, requireRoles } from "../middleware/role.middleware";

const router = Router();

router.get("/all", getAllIncidentsController);
router.get("/get-incidents/:employeeId", getIncidents);
router.post("/create-incident/:employeeId", requireRoles(...MODIFY_ROLES), createIncidentController);
router.put("/update-incident/:id", requireRoles(...MODIFY_ROLES), updateIncidentController);
router.delete("/delete-incident/:id", requireRoles(...MODIFY_ROLES), deleteIncidentController);

export default router;
