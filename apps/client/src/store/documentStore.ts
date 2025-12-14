import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { DocumentData, DocumentChunk, DocumentProcessingStatus } from '@warroom/shared';
import { api } from '@/services/api';

interface DocumentState {
  document: DocumentData | null;
  processingStatus: DocumentProcessingStatus | null;
  selectedChunk: DocumentChunk | null;
  highlightedCitation: string | null;
  isUploading: boolean;
  error: string | null;

  // Actions
  uploadDocument: (file: File) => Promise<DocumentData | null>;
  setDocument: (document: DocumentData | null) => void;
  setProcessingStatus: (status: DocumentProcessingStatus | null) => void;
  selectChunk: (chunk: DocumentChunk | null) => void;
  highlightCitation: (citationId: string | null) => void;
  reset: () => void;
}

const initialState = {
  document: null,
  processingStatus: null,
  selectedChunk: null,
  highlightedCitation: null,
  isUploading: false,
  error: null,
};

export const useDocumentStore = create<DocumentState>()(
  immer((set) => ({
    ...initialState,

    uploadDocument: async (file) => {
      set((state) => {
        state.isUploading = true;
        state.error = null;
        state.processingStatus = {
          status: 'uploading',
          progress: 0,
          message: 'Uploading document...',
        };
      });

      try {
        const formData = new FormData();
        formData.append('file', file);

        // Upload
        set((state) => {
          if (state.processingStatus) {
            state.processingStatus.progress = 30;
            state.processingStatus.message = 'Processing document...';
            state.processingStatus.status = 'processing';
          }
        });

        const response = await api.post<{ document: DocumentData }>('/api/documents/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        const document = response.data.document;

        set((state) => {
          state.document = document;
          state.processingStatus = {
            status: 'complete',
            progress: 100,
            message: 'Document ready',
          };
          state.isUploading = false;
        });

        return document;
      } catch (error) {
        set((state) => {
          state.error = error instanceof Error ? error.message : 'Failed to upload document';
          state.processingStatus = {
            status: 'error',
            progress: 0,
            message: state.error,
          };
          state.isUploading = false;
        });
        return null;
      }
    },

    setDocument: (document) => {
      set((state) => {
        state.document = document;
      });
    },

    setProcessingStatus: (status) => {
      set((state) => {
        state.processingStatus = status;
      });
    },

    selectChunk: (chunk) => {
      set((state) => {
        state.selectedChunk = chunk;
      });
    },

    highlightCitation: (citationId) => {
      set((state) => {
        state.highlightedCitation = citationId;
      });
    },

    reset: () => {
      set(initialState);
    },
  }))
);
