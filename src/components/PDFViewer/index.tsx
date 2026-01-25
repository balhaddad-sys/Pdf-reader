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
      <div
        className="h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800"
        onDrop={handleFileDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        <div className="text-center p-16 max-w-lg animate-fade-in">
          <div className="mb-8">
            <svg
              className="w-24 h-24 mx-auto text-blue-500 dark:text-blue-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-3">
            Professional PDF Reader
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
            Drop your PDF here or click to browse
          </p>
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-12 hover:border-blue-500 dark:hover:border-blue-400 transition-colors">
            <input
              type="file"
              accept=".pdf"
              className="hidden"
              id="pdf-upload"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  const reader = new FileReader()
                  reader.onload = (ev) => {
                    if (ev.target?.result instanceof ArrayBuffer) loadDocument(ev.target.result)
                  }
                  reader.readAsArrayBuffer(file)
                }
              }}
            />
            <label
              htmlFor="pdf-upload"
              className="btn btn-primary px-8 py-3 text-base cursor-pointer inline-block shadow-lg hover:shadow-xl"
            >
              Select PDF File
            </label>
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              Supports PDF files up to 100MB
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 overflow-hidden">
      <PDFSidebar onPageClick={scrollToPage} currentPage={currentPage} />
      <div className="flex-1 flex flex-col min-w-0">
        <PDFToolbar onPageChange={scrollToPage} currentPage={currentPage} totalPages={document.numPages} />
        <SearchPanel />
        <div className="flex-1 overflow-hidden relative">
          <Virtuoso
            ref={virtuosoRef}
            totalCount={document.numPages}
            itemContent={(index) => <PDFPage pageNumber={index + 1} scale={scale} />}
            defaultItemHeight={800}
            rangeChanged={handleRangeChanged}
            overscan={2}
            className="pdf-viewer-virtuoso"
          />
        </div>
      </div>
    </div>
  )
}
