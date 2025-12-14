import { v4 as uuid } from 'uuid';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import type { DocumentData, DocumentChunk, SupportedFileType } from '@warroom/shared';

// In-memory storage (replace with database for production)
const documents = new Map<string, DocumentData>();

function getFileType(mimetype: string): SupportedFileType {
  const typeMap: Record<string, SupportedFileType> = {
    'application/pdf': 'pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    'text/plain': 'txt',
    'text/markdown': 'md',
  };
  return typeMap[mimetype] || 'txt';
}

async function extractText(file: Express.Multer.File): Promise<string> {
  const fileType = getFileType(file.mimetype);

  switch (fileType) {
    case 'pdf': {
      const pdfData = await pdfParse(file.buffer);
      return pdfData.text;
    }
    case 'docx': {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      return result.value;
    }
    case 'txt':
    case 'md':
    default:
      return file.buffer.toString('utf-8');
  }
}

function chunkDocument(content: string, chunkSize = 1000, overlap = 100): DocumentChunk[] {
  const chunks: DocumentChunk[] = [];
  let offset = 0;

  // Split by paragraphs first, then combine into chunks
  const paragraphs = content.split(/\n\n+/);
  let currentChunk = '';
  let chunkStart = 0;

  for (const paragraph of paragraphs) {
    if (currentChunk.length + paragraph.length > chunkSize && currentChunk.length > 0) {
      // Save current chunk
      chunks.push({
        id: uuid(),
        content: currentChunk.trim(),
        startOffset: chunkStart,
        endOffset: offset,
        metadata: {},
      });

      // Start new chunk with overlap
      const overlapText = currentChunk.slice(-overlap);
      currentChunk = overlapText + paragraph + '\n\n';
      chunkStart = offset - overlap;
    } else {
      currentChunk += paragraph + '\n\n';
    }
    offset += paragraph.length + 2;
  }

  // Don't forget the last chunk
  if (currentChunk.trim()) {
    chunks.push({
      id: uuid(),
      content: currentChunk.trim(),
      startOffset: chunkStart,
      endOffset: offset,
      metadata: {},
    });
  }

  // Try to extract section titles
  chunks.forEach((chunk, index) => {
    const lines = chunk.content.split('\n');
    const firstLine = lines[0];

    // Simple heuristic: if first line is short and followed by content, it might be a title
    if (firstLine && firstLine.length < 100 && lines.length > 1) {
      // Check if it looks like a heading
      if (firstLine.match(/^#+\s/) || firstLine.match(/^[A-Z][^.!?]*$/) || firstLine.match(/^\d+\./)) {
        chunk.sectionTitle = firstLine.replace(/^#+\s*/, '').trim();
      }
    }

    // Estimate page number (rough approximation)
    chunk.pageNumber = Math.floor(index / 3) + 1;
  });

  return chunks;
}

export const documentService = {
  async processDocument(file: Express.Multer.File): Promise<DocumentData> {
    const id = uuid();
    const content = await extractText(file);
    const chunks = chunkDocument(content);

    // Generate a simple summary (first 500 chars as placeholder)
    // In production, you'd use an LLM for this
    const summary = content.slice(0, 500).trim() + '...';

    const document: DocumentData = {
      id,
      name: file.originalname,
      originalName: file.originalname,
      mimeType: file.mimetype,
      fileType: getFileType(file.mimetype),
      size: file.size,
      content,
      chunks,
      summary,
      uploadedAt: new Date().toISOString(),
      processedAt: new Date().toISOString(),
    };

    documents.set(id, document);
    return document;
  },

  getDocument(id: string): DocumentData | undefined {
    return documents.get(id);
  },

  getChunk(documentId: string, chunkId: string): DocumentChunk | undefined {
    const document = documents.get(documentId);
    return document?.chunks.find((c) => c.id === chunkId);
  },

  deleteDocument(id: string): boolean {
    return documents.delete(id);
  },
};
