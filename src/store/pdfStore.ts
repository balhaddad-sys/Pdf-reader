import { create } from 'zustand'
import * as pdfjsLib from 'pdfjs-dist'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import type { PageInfo, PDFMetadata } from '@/types/pdf'

const workerSrc = `${import.meta.env.BASE_URL}pdf.worker.min.js`
pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc
console.log('PDF.js worker configured:', workerSrc)

export type Theme = 'light' | 'dark' | 'sepia'
export type ViewMode = 'single' | 'spread'

interface PDFState {
  document: { proxy: PDFDocumentProxy; numPages: number; metadata: PDFMetadata } | null
  pageInfos: PageInfo[]
  scale: number
  rotation: number
  currentPage: number
  sidebarOpen: boolean
  searchOpen: boolean
  theme: Theme
  viewMode: ViewMode
  bookmarks: number[]
  useSerifFont: boolean
  isLoading: boolean
  error: string | null

  loadDocument: (source: string | ArrayBuffer) => Promise<void>
  closeDocument: () => void
  setScale: (scale: number) => void
  zoomIn: () => void
  zoomOut: () => void
  rotateClockwise: () => void
  setCurrentPage: (page: number) => void
  toggleSidebar: () => void
  toggleSearch: () => void
  setTheme: (theme: Theme) => void
  setViewMode: (mode: ViewMode) => void
  toggleBookmark: (page: number) => void
  toggleSerifFont: () => void
  clearError: () => void
}

const SCALE_VALUES = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4]

export const usePDFStore = create<PDFState>()((set, get) => ({
  document: null,
  pageInfos: [],
  scale: 1,
  rotation: 0,
  currentPage: 1,
  sidebarOpen: true,
  searchOpen: false,
  theme: 'light',
  viewMode: 'single',
  bookmarks: [],
  useSerifFont: false,
  isLoading: false,
  error: null,

  loadDocument: async (source) => {
    try {
      console.log('Starting PDF load...')
      set({ isLoading: true, error: null })

      const loadingTask = pdfjsLib.getDocument({
        data: source instanceof ArrayBuffer ? source : undefined,
        url: typeof source === 'string' ? source : undefined,
        cMapUrl: 'https://unpkg.com/pdfjs-dist@latest/cmaps/',
        cMapPacked: true,
      })

      const proxy = await loadingTask.promise
      console.log('PDF loaded successfully, pages:', proxy.numPages)

      const metadata = await proxy.getMetadata()

      const pageInfos: PageInfo[] = []
      let offsetY = 0

      for (let i = 1; i <= proxy.numPages; i++) {
        const page = await proxy.getPage(i)
        const viewport = page.getViewport({ scale: 1 })
        pageInfos.push({
          pageNumber: i,
          dimensions: { width: viewport.width, height: viewport.height, rotation: page.rotate },
          offsetY,
        })
        offsetY += viewport.height + 16
      }

      set({
        document: {
          proxy,
          numPages: proxy.numPages,
          metadata: {
            title: (metadata?.info as Record<string, unknown>)?.Title as string,
            author: (metadata?.info as Record<string, unknown>)?.Author as string,
          },
        },
        pageInfos,
        currentPage: 1,
        isLoading: false,
        error: null,
      })

      console.log('PDF rendering complete')
    } catch (error) {
      console.error('Failed to load PDF:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to load PDF file'
      set({
        isLoading: false,
        error: errorMessage,
        document: null,
        pageInfos: [],
      })
    }
  },

  closeDocument: () => {
    get().document?.proxy.destroy()
    set({ document: null, pageInfos: [], currentPage: 1, error: null })
  },

  setScale: (scale) => set({ scale: Math.max(0.25, Math.min(5, scale)) }),
  zoomIn: () => {
    const { scale } = get()
    const next = SCALE_VALUES.find((s) => s > scale) ?? 5
    set({ scale: next })
  },
  zoomOut: () => {
    const { scale } = get()
    const next = [...SCALE_VALUES].reverse().find((s) => s < scale) ?? 0.25
    set({ scale: next })
  },
  rotateClockwise: () => set((s) => ({ rotation: (s.rotation + 90) % 360 })),
  setCurrentPage: (page) => {
    const { document } = get()
    if (document && page >= 1 && page <= document.numPages) set({ currentPage: page })
  },
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleSearch: () => set((s) => ({ searchOpen: !s.searchOpen })),
  setTheme: (theme) => {
    set({ theme })
    document.documentElement.classList.remove('light', 'dark', 'sepia')
    document.documentElement.classList.add(theme)
  },
  setViewMode: (mode) => set({ viewMode: mode }),
  toggleBookmark: (page) =>
    set((s) => ({
      bookmarks: s.bookmarks.includes(page)
        ? s.bookmarks.filter((p) => p !== page)
        : [...s.bookmarks, page].sort((a, b) => a - b),
    })),
  toggleSerifFont: () => set((s) => ({ useSerifFont: !s.useSerifFont })),
  clearError: () => set({ error: null }),
}))
