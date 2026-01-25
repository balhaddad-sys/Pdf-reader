import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuid } from 'uuid'
import type { Annotation, AnnotationType } from '@/types/pdf'

interface AnnotationState {
  annotations: Record<string, Annotation[]>
  currentDocumentId: string | null
  selectedAnnotationId: string | null
  activeTool: AnnotationType | null
  activeColor: string

  setCurrentDocument: (id: string) => void
  addAnnotation: (annotation: Omit<Annotation, 'id' | 'createdAt' | 'updatedAt'>) => string
  updateAnnotation: (id: string, updates: Partial<Annotation>) => void
  deleteAnnotation: (id: string) => void
  selectAnnotation: (id: string | null) => void
  setActiveTool: (tool: AnnotationType | null) => void
  setActiveColor: (color: string) => void
  getPageAnnotations: (pageNumber: number) => Annotation[]
}

export const useAnnotationStore = create<AnnotationState>()(
  persist(
    (set, get) => ({
      annotations: {},
      currentDocumentId: null,
      selectedAnnotationId: null,
      activeTool: null,
      activeColor: '#FFEB3B',

      setCurrentDocument: (id) => set({ currentDocumentId: id }),

      addAnnotation: (annotation) => {
        const id = uuid()
        const { currentDocumentId, annotations } = get()
        if (!currentDocumentId) return id

        const newAnnotation: Annotation = {
          ...annotation,
          id,
          createdAt: new Date(),
          updatedAt: new Date(),
        }

        set({
          annotations: {
            ...annotations,
            [currentDocumentId]: [...(annotations[currentDocumentId] || []), newAnnotation],
          },
        })
        return id
      },

      updateAnnotation: (id, updates) => {
        const { currentDocumentId, annotations } = get()
        if (!currentDocumentId) return

        set({
          annotations: {
            ...annotations,
            [currentDocumentId]: (annotations[currentDocumentId] || []).map((a) =>
              a.id === id ? { ...a, ...updates, updatedAt: new Date() } : a
            ),
          },
        })
      },

      deleteAnnotation: (id) => {
        const { currentDocumentId, annotations, selectedAnnotationId } = get()
        if (!currentDocumentId) return

        set({
          annotations: {
            ...annotations,
            [currentDocumentId]: (annotations[currentDocumentId] || []).filter((a) => a.id !== id),
          },
          selectedAnnotationId: selectedAnnotationId === id ? null : selectedAnnotationId,
        })
      },

      selectAnnotation: (id) => set({ selectedAnnotationId: id }),
      setActiveTool: (tool) => set({ activeTool: tool }),
      setActiveColor: (color) => set({ activeColor: color }),

      getPageAnnotations: (pageNumber) => {
        const { currentDocumentId, annotations } = get()
        if (!currentDocumentId) return []
        return (annotations[currentDocumentId] || []).filter((a) => a.pageNumber === pageNumber)
      },
    }),
    { name: 'pdf-annotations', partialize: (state) => ({ annotations: state.annotations }) }
  )
)
