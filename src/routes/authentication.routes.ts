import { Router } from "express";
import { signIn, validateToken } from "../controllers/authentication.controller";
import { loginRateLimit } from "../middleware/loginRateLimit.middleware";

const route = Router();

route.post("/signIn", loginRateLimit, signIn);
route.post("/validateToken", validateToken);

export default route;