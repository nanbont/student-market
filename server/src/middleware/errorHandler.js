import { AppError } from '../utils/AppError.js';
import { env, isProduction } from '../config/env.js';

function toAppError(err) {
  if (err instanceof AppError) return err;
  if (err.type === 'entity.parse.failed') {
    return new AppError(400, 'INVALID_JSON', 'Request body is not valid JSON');
  }
  if (err.name === 'CastError') {
    return new AppError(400, 'INVALID_ID', 'Invalid id');
  }
  if (err.code === 'ENOENT') {
    return new AppError(404, 'FILE_NOT_FOUND', 'File not found');
  }
  if (err.expose && err.status < 500) {
    return new AppError(err.status, err.status === 404 ? 'NOT_FOUND' : 'BAD_REQUEST', err.message);
  }
  if (err.code === 11000) {
    return new AppError(409, 'ALREADY_EXISTS', 'This value is already in use');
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
