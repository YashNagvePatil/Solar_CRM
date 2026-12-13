import { validationResult } from "express-validator";
import ApiError from "../helpers/apiError.js";

/**
 * Run express-validator checks and forward formatted 400 errors to the global error handler.
 */
const validate = (req, _res, next) => {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return next(new ApiError(400, formattedErrors[0].message, formattedErrors));
};

export default validate;
