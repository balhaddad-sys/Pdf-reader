import { useEffect } from 'react'
import { usePDFStore } from '@/store/pdfStore'
import { useAnnotationStore } from '@/store/annotationStore'

export function useKeyboardShortcuts() {
  const { document, currentPage, setCurrentPage, zoomIn, zoomOut, rotateClockwise, toggleSidebar, toggleSearch } = usePDFStore()
  const { setActiveTool, deleteAnnotation, selectedAnnotationId } = useAnnotationStore()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const mod = e.ctrlKey || e.metaKey

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        if (document && currentPage < document.numPages) setCurrentPage(currentPage + 1)
      }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        if (currentPage > 1) setCurrentPage(currentPage - 1)
      }
      if (e.key === 'Home') { e.preventDefault(); setCurrentPage(1) }
      if (e.key === 'End' && document) { e.preventDefault(); setCurrentPage(document.numPages) }
      if (mod && (e.key === '=' || e.key === '+')) { e.preventDefault(); zoomIn() }
      if (mod && e.key === '-') { e.preventDefault(); zoomOut() }
      if (e.key === 'r' && !mod) rotateClockwise()
      if (mod && e.key === 'b') { e.preventDefault(); toggleSidebar() }
      if (mod && e.key === 'f') { e.preventDefault(); toggleSearch() }
      if (e.key === 'h' && !mod) setActiveTool('highlight')
      if (e.key === 'd' && !mod) setActiveTool('drawing')
      if (e.key === 'n' && !mod) setActiveTool('note')
      if (e.key === 'Escape') { setActiveTool(null); if (usePDFStore.getState().searchOpen) toggleSearch() }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedAnnotationId) deleteAnnotation(selectedAnnotationId)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [document, currentPage, setCurrentPage, zoomIn, zoomOut, rotateClockwise, toggleSidebar, toggleSearch, setActiveTool, deleteAnnotation, selectedAnnotationId])
}
