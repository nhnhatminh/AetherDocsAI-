import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { authenticateToken, requireRole } from '../middlewares/auth.middleware.js';
import { aiService } from '../services/ai.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, '../../../ai-service/data/input');

// Ensure target directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Keep original file name but clean special characters or append timestamp to prevent duplicate collisions
    const fileExt = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, fileExt);
    const safeName = baseName.replace(/[^a-zA-Z0-9_\-\s]/g, '');
    cb(null, `${safeName}${fileExt}`);
  }
});

// File filter (Only allow PDF)
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf' || path.extname(file.originalname).toLowerCase() === '.pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

const router = Router();

router.post('/upload', authenticateToken, requireRole('admin'), (req, res, next) => {
  upload.single('file')(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({
        status: 'error',
        detail: `Upload limit exceeded or configuration error: ${err.message}`
      });
    } else if (err) {
      return res.status(400).json({
        status: 'error',
        detail: err.message
      });
    }

    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        detail: 'No file uploaded. Please send a PDF file under the form-data key "file".'
      });
    }

    try {
      console.log(`[INFO] PDF Uploaded successfully: ${req.file.filename} by admin user '${req.user.username}'`);
      
      // Trigger RAG Ingestion in AI Service asynchronously
      const ingestResult = await aiService.ingest();
      
      return res.status(200).json({
        status: 'success',
        message: 'Tài liệu đã được tải lên và lưu vào hệ thống thành công.',
        filename: req.file.filename,
        aiServiceResponse: ingestResult
      });
    } catch (error) {
      console.error(`[ERROR] Ingestion trigger failed after file upload: ${error.message}`);
      return res.status(200).json({
        status: 'success',
        message: 'Tài liệu đã tải lên thành công nhưng không thể tự động đồng bộ. Vui lòng thử lại quá trình đồng bộ vector.',
        filename: req.file.filename,
        error: error.message
      });
    }
  });
});

export default router;
