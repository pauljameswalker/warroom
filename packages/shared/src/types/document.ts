export type SupportedFileType = 'pdf' | 'docx' | 'txt' | 'md';

export interface DocumentChunk {
  id: string;
  content: string;
  pageNumber?: number;
  sectionTitle?: string;
  startOffset: number;
  endOffset: number;
  metadata: Record<string, unknown>;
}

export interface DocumentData {
  id: string;
  name: string;
  originalName: string;
  mimeType: string;
  fileType: SupportedFileType;
  size: number;
  content: string;
  chunks: DocumentChunk[];
  summary: string | null;
  pageCount?: number;
  uploadedAt: string;
  processedAt: string | null;
}

export interface DocumentUploadResponse {
  success: boolean;
  document?: DocumentData;
  error?: string;
}

export interface DocumentProcessingStatus {
  status: 'uploading' | 'processing' | 'summarizing' | 'complete' | 'error';
  progress: number;
  message: string;
}
