import { Router } from 'express';
import multer from 'multer';
import { v4 as uuid } from 'uuid';
import { documentService } from '../services/documentService.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'text/markdown',
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Supported: PDF, DOCX, TXT, MD'));
    }
  },
});

export const documentsRouter = Router();

// Upload and process document
documentsRouter.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const document = await documentService.processDocument(req.file);
    res.json({ success: true, document });
  } catch (error) {
    next(error);
  }
});

// Get document by ID
documentsRouter.get('/:id', async (req, res, next) => {
  try {
    const document = documentService.getDocument(req.params.id);
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }
    res.json({ document });
  } catch (error) {
    next(error);
  }
});

// Get document chunk
documentsRouter.get('/:id/chunks/:chunkId', async (req, res, next) => {
  try {
    const { id, chunkId } = req.params;
    const chunk = documentService.getChunk(id, chunkId);
    if (!chunk) {
      return res.status(404).json({ error: 'Chunk not found' });
    }
    res.json({ chunk });
  } catch (error) {
    next(error);
  }
});
