import { create } from 'zustand'
import { documentAPI } from '../../../shared/utils/api'

export const useFileStore = create((set, get) => ({
  files: [],
  activeDocId: null,
  activeDoc: null,
  summaryData: null,
  analyzing: false,
  uploading: false,

  setFiles: (files) => set({ files }),
  setUploading: (v) => set({ uploading: v }),
  setAnalyzing: (v) => set({ analyzing: v }),

  refreshFiles: async () => {
    try {
      const data = await documentAPI.list()
      const files = data.documents || data.files || (Array.isArray(data) ? data : [])
      set({ files })
    } catch (err) {
      console.error('Failed to refresh files:', err)
    }
  },

  setActiveDoc: (docId, doc = null) => set({ activeDocId: docId, activeDoc: doc, summaryData: null }),
  setActive: (docId, summaryData = null) => set({ activeDocId: docId, summaryData }),
  setSummary: (data) => set({ summaryData: data }),
  clearActive: () => set({ activeDocId: null, activeDoc: null, summaryData: null }),
}))