import { AppError } from '../utils/AppError.js';
import { env, isProduction } from '../config/env.js';

function toAppError(err) {
  if (err instanceof AppError) return err;
  if (err.type === 'entity.parse.failed') {
    return new AppError(400, 'INVALID_JSON', 'Request body is not valid JSON');
  }
  return new AppError(500, 'INTERNAL_ERROR', 'Something went wrong');
}

export function errorHandler(err, req, res, _next) {
  const appError = toAppError(err);

  if (appError.status === 500 && env.NODE_ENV !== 'test') console.error(err);

  const body = { code: appError.code, message: appError.message };
  if (appError.details) body.details = appError.details;
  if (appError.status === 500 && !isProduction) body.stack = err.stack;

  res.status(appError.status).json({ error: body });
}
