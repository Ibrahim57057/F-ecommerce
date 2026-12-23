import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import AppError from '../utils/AppError.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const IMAGE_MIMETYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(__dirname, '..', 'public', 'uploads', 'avatars'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `${req.user._id}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  if (IMAGE_MIMETYPES.has(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Profile photo must be a JPEG, PNG, WebP or GIF image', 400));
  }
};

/** Single-image upload for profile avatars — max 2 MB. */
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
}).single('photo');

/** multer → AppError so clients get a clean 400 instead of a 500. */
export const avatarUpload = (req, res, next) =>
  upload(req, res, (err) => {
    if (!err) return next();
    if (err instanceof AppError) return next(err);
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(new AppError('Profile photo must be smaller than 2 MB', 400));
    }
    return next(new AppError(err.message || 'Photo upload failed', 400));
  });
