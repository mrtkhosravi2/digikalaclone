import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticate, requireRole } from '../../middleware/auth';
import { ApiError } from '../../lib/errors';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const name = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new ApiError(400, 'فقط فایل‌های تصویری مجاز هستند (jpg، png، webp)'));
    }
  },
});

const router = Router();

router.post(
  '/',
  authenticate,
  requireRole('ADMIN'),
  upload.single('file'),
  (req: Request, res: Response) => {
    if (!req.file) {
      throw ApiError.badRequest('فایلی ارسال نشد');
    }
    const url = `/uploads/${req.file.filename}`;
    res.json({ url });
  }
);

export default router;
