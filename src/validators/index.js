import { body } from "express-validator";

const userRegisterValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required") // this will only run if above method - notEmpty fails
      .isEmail()
      .withMessage("Email is invalid"), // this will only run if above method - isEmail fails
    body("username")
      .trim()
      .notEmpty()
      .withMessage("Username is required")
      .isLowercase()
      .withMessage("Username must be in lower case")
      .isLength({ min: 3 })
      .withMessage("Username must be at least 3 characters long"),
    body("password").trim().notEmpty().withMessage("Password is required"),
    body("fullName").optional().trim()
  ];
};

const userLoginValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required") // this will only run if above method - notEmpty fails
      .isEmail()
      .withMessage("Email is invalid"), // this will only run if above method - isEmail fails
    body("password").trim().notEmpty().withMessage("Password is required")
  ];
};

export { userRegisterValidator, userLoginValidator };
