import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { Upload, FileText, File, AlertCircle, Loader2 } from 'lucide-react';
import { useDocumentStore } from '@/store/documentStore';

const ACCEPTED_TYPES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'text/plain': ['.txt'],
  'text/markdown': ['.md'],
};

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export function DocumentUpload() {
  const { uploadDocument, processingStatus, isUploading, error } = useDocumentStore();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      await uploadDocument(file);
    }
  }, [uploadDocument]);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxSize: MAX_SIZE,
    maxFiles: 1,
    disabled: isUploading,
  });

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return FileText;
    return File;
  };

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer ${
          isDragActive
            ? 'border-accent-blue bg-accent-blue/10'
            : 'border-bg-hover hover:border-accent-blue hover:bg-bg-card'
        } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} />

        <motion.div
          animate={{
            scale: isDragActive ? 1.05 : 1,
            y: isDragActive ? -5 : 0,
          }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          {isUploading ? (
            <Loader2 className="w-12 h-12 mx-auto text-accent-blue animate-spin" />
          ) : (
            <Upload className={`w-12 h-12 mx-auto ${isDragActive ? 'text-accent-blue' : 'text-text-muted'}`} />
          )}

          <div>
            <p className="text-lg font-medium">
              {isDragActive
                ? 'Drop your document here'
                : isUploading
                ? 'Processing...'
                : 'Drag & drop a document'}
            </p>
            <p className="text-sm text-text-secondary mt-1">
              or click to browse
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-text-muted">
            <span className="badge-default">PDF</span>
            <span className="badge-default">DOCX</span>
            <span className="badge-default">TXT</span>
            <span className="badge-default">MD</span>
          </div>

          <p className="text-xs text-text-muted">
            Maximum file size: 10MB
          </p>
        </motion.div>
      </div>

      {/* Processing Status */}
      {processingStatus && processingStatus.status !== 'complete' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-bg-card rounded-lg p-4"
        >
          <div className="flex items-center gap-3">
            {processingStatus.status === 'error' ? (
              <AlertCircle className="w-5 h-5 text-accent-red" />
            ) : (
              <Loader2 className="w-5 h-5 text-accent-blue animate-spin" />
            )}
            <div className="flex-1">
              <p className="text-sm font-medium">{processingStatus.message}</p>
              {processingStatus.status !== 'error' && (
                <div className="mt-2 h-1.5 bg-bg-hover rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${processingStatus.progress}%` }}
                    className="h-full bg-accent-blue"
                    transition={{ duration: 0.3 }}
                  />
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* File Rejection Errors */}
      {fileRejections.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-accent-red/10 border border-accent-red/30 rounded-lg p-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-accent-red mt-0.5" />
            <div>
              <p className="text-sm font-medium text-accent-red">Upload Failed</p>
              <ul className="mt-1 text-sm text-accent-red/80">
                {fileRejections.map(({ file, errors }) => (
                  <li key={file.name}>
                    {file.name}: {errors.map((e) => e.message).join(', ')}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}

      {/* General Error */}
      {error && !fileRejections.length && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-accent-red/10 border border-accent-red/30 rounded-lg p-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-accent-red mt-0.5" />
            <div>
              <p className="text-sm font-medium text-accent-red">Error</p>
              <p className="mt-1 text-sm text-accent-red/80">{error}</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
