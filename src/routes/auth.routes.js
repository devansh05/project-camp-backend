import Router from "express";
import { registerUser, loginUser } from "../controllers/auth.controllers.js";
import { validate } from "../middlewares/validator.middleware.js";
import { userRegisterValidator } from "../validators/index.js";

const router = Router();

//Validate is the middleware that collects the errors for response and userRegisterValidator is the function that validates
router.route("/register").post(userRegisterValidator(), validate, registerUser);

router.route("/login").post(registerUser, loginUser);

export default router;
