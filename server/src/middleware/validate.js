import { AppError } from '../utils/AppError.js';

const toDetails = (issues) =>
  issues.map((issue) => ({
    field: issue.path.join('.'),
    code: issue.code,
    message: issue.message,
  }));

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    return next(
      new AppError(
        400,
        'VALIDATION_ERROR',
        'Some fields are invalid',
        toDetails(result.error.issues),
      ),
    );
  }
  req.body = result.data;
  next();
};

export const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query ?? {});
  if (!result.success) {
    return next(
      new AppError(
        400,
        'VALIDATION_ERROR',
        'Some filters are invalid',
        toDetails(result.error.issues),
      ),
    );
  }
  req.filters = result.data;
  next();
};
