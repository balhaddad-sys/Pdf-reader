import type { PDFDocumentProxy } from 'pdfjs-dist'

export interface PDFDocument {
  proxy: PDFDocumentProxy
  numPages: number
  metadata: PDFMetadata
}

export interface PDFMetadata {
  title?: string
  author?: string
}

export interface PageDimensions {
  width: number
  height: number
  rotation: number
}

export interface PageInfo {
  pageNumber: number
  dimensions: PageDimensions
  offsetY: number
}

export interface SearchResult {
  pageNumber: number
  matchIndex: number
  text: string
}

export type AnnotationType = 'highlight' | 'drawing' | 'note' | 'rectangle'

export interface Annotation {
  id: string
  type: AnnotationType
  pageNumber: number
  color: string
  opacity: number
  createdAt: Date
  updatedAt: Date
  rects?: Array<{ x: number; y: number; width: number; height: number }>
  position?: { x: number; y: number }
  content?: string
  paths?: Array<{ x: number; y: number }>
  strokeWidth?: number
  bounds?: { x: number; y: number; width: number; height: number }
}
