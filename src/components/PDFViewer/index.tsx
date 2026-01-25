import { useRef, useCallback } from 'react'
import { Virtuoso, type VirtuosoHandle } from 'react-virtuoso'
import { usePDFStore } from '@/store/pdfStore'
import PDFPage from './PDFPage'
import PDFToolbar from './PDFToolbar'
import PDFSidebar from './PDFSidebar'
import SearchPanel from './SearchPanel'

export default function PDFViewer() {
  const virtuosoRef = useRef<VirtuosoHandle>(null)
  const { document, scale, currentPage, setCurrentPage, loadDocument } = usePDFStore()

  const scrollToPage = useCallback((pageNumber: number) => {
    virtuosoRef.current?.scrollToIndex({ index: pageNumber - 1, align: 'start', behavior: 'smooth' })
  }, [])

  const handleRangeChanged = useCallback(({ startIndex }: { startIndex: number }) => {
    setCurrentPage(startIndex + 1)
  }, [setCurrentPage])

  const handleFileDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file?.type === 'application/pdf') {
      const reader = new FileReader()
      reader.onload = (event) => {
        if (event.target?.result instanceof ArrayBuffer) {
          loadDocument(event.target.result)
        }
      }
      reader.readAsArrayBuffer(file)
    }
  }, [loadDocument])

  if (!document) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900"
           onDrop={handleFileDrop} onDragOver={(e) => e.preventDefault()}>
        <div className="text-center p-12 border-2 border-dashed border-gray-300 rounded-xl">
          <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
            Drop PDF here or click to upload
          </p>
          <input type="file" accept=".pdf" className="hidden" id="pdf-upload"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) {
                const reader = new FileReader()
                reader.onload = (ev) => {
                  if (ev.target?.result instanceof ArrayBuffer) loadDocument(ev.target.result)
                }
                reader.readAsArrayBuffer(file)
              }
            }} />
          <label htmlFor="pdf-upload" className="mt-4 inline-block px-6 py-2 bg-blue-600
                 text-white rounded-lg cursor-pointer hover:bg-blue-700">Select File</label>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <PDFSidebar onPageClick={scrollToPage} currentPage={currentPage} />
      <div className="flex-1 flex flex-col">
        <PDFToolbar onPageChange={scrollToPage} currentPage={currentPage} totalPages={document.numPages} />
        <SearchPanel />
        <div className="flex-1 overflow-hidden">
          <Virtuoso
            ref={virtuosoRef}
            totalCount={document.numPages}
            itemContent={(index) => <PDFPage pageNumber={index + 1} scale={scale} />}
            defaultItemHeight={800}
            rangeChanged={handleRangeChanged}
            overscan={2}
          />
        </div>
      </div>
    </div>
  )
}
