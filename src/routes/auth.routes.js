import Router from "express";
import { registerUser, loginUser } from "../controllers/auth.controllers.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
  userRegisterValidator,
  userLoginValidator
} from "../validators/index.js";

const router = Router();

//Validate is the middleware that collects the errors for response and userRegisterValidator is the function that validates
router.route("/register").post(userRegisterValidator(), validate, registerUser);

router.route("/login").post(userLoginValidator(), validate, loginUser);

export default router;
