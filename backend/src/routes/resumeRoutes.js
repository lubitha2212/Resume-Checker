import { Router } from 'express';
import multer from 'multer';
import auth from '../middleware/auth.js';
import { uploadResume } from '../controllers/resumeController.js';
const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    cb(allowed.includes(file.mimetype) ? null : new Error('Only PDF and DOCX files are allowed'), allowed.includes(file.mimetype));
  }
});
router.post('/upload', auth, upload.single('resume'), uploadResume);
export default router;
