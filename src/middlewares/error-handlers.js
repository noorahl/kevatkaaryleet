import { validationResult } from "express-validator";

const validationErrors = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const messages = errors
      .array()
      .map((error) => `${error.path}: ${error.msg}`)
      .join(", ");

    const error = new Error(messages);

    error.status = 400;

    next(error);

    return;
  }

  next();
};

export { validationErrors };
