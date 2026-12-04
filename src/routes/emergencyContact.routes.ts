import { Router } from "express";
import {
  createContact,
  deleteContact,
  getContacts,
  updateContact,
} from "../controllers/emergencyContact.controller";
import { MODIFY_ROLES, requireRoles } from "../middleware/role.middleware";

const router = Router();

router.get("/get-contacts/:employeeId", getContacts);
router.post("/create-contact/:employeeId", requireRoles(...MODIFY_ROLES), createContact);
router.put("/update-contact/:id", requireRoles(...MODIFY_ROLES), updateContact);
router.delete("/delete-contact/:id", requireRoles(...MODIFY_ROLES), deleteContact);

export default router;
