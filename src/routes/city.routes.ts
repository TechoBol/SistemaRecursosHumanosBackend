import { Router } from "express";
import {
  createCity,
  deleteCity,
  getCityById,
  getCities,
  updateCity,
} from "../controllers/city.controller";
import { MODIFY_ROLES, requireRoles } from "../middleware/role.middleware";

const router = Router();

router.get("/get-cities", getCities);
router.get("/get-city/:id", getCityById);
router.post("/create-city", requireRoles(...MODIFY_ROLES), createCity);
router.put("/update-city/:id", requireRoles(...MODIFY_ROLES), updateCity);
router.delete("/delete-city/:id", requireRoles(...MODIFY_ROLES), deleteCity);

export default router;
