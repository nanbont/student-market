import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const IMAGE_TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function uploadPath(folder, filename) {
  return path.join(env.UPLOAD_DIR, folder, filename);
}

export function uploadFolder(folder) {
  return path.join(env.UPLOAD_DIR, folder);
}

function imageUpload(folder, maxFiles) {
  const storage = multer.diskStorage({
    destination(req, file, done) {
      const dir = uploadFolder(folder);
      fs.mkdir(dir, { recursive: true }, (error) => done(error, dir));
    },
    filename(req, file, done) {
      done(null, `${crypto.randomUUID()}${IMAGE_TYPES[file.mimetype]}`);
    },
  });

  return multer({
    storage,
    limits: { fileSize: MAX_IMAGE_BYTES, files: maxFiles },
    fileFilter(req, file, done) {
      if (IMAGE_TYPES[file.mimetype]) return done(null, true);
      done(new AppError(400, 'INVALID_FILE_TYPE', 'Upload a JPG, PNG or WebP image'));
    },
  });
}

const handleUploadResult = (req, next) => (error) => {
  if (error?.code === 'LIMIT_FILE_SIZE') {
    return next(new AppError(400, 'FILE_TOO_LARGE', 'The image must be 5 MB or smaller'));
  }
  if (error?.code === 'LIMIT_FILE_COUNT' || error?.code === 'LIMIT_UNEXPECTED_FILE') {
    return next(new AppError(400, 'TOO_MANY_PHOTOS', 'Too many photos'));
  }
  if (error instanceof multer.MulterError) {
    return next(new AppError(400, 'UPLOAD_ERROR', error.message));
  }
  if (error) return next(error);
  const hasFiles = req.file || req.files?.length;
  if (!hasFiles) return next(new AppError(400, 'FILE_REQUIRED', 'Add a photo'));
  next();
};

export const singleImage = (folder, field) => (req, res, next) =>
  imageUpload(folder, 1).single(field)(req, res, handleUploadResult(req, next));

export const multipleImages = (folder, field, maxFiles) => (req, res, next) =>
  imageUpload(folder, maxFiles).array(field, maxFiles)(req, res, handleUploadResult(req, next));
