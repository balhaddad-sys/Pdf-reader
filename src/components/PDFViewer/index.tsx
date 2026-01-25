import { useRef, useCallback, useState } from 'react'
import { Virtuoso, type VirtuosoHandle } from 'react-virtuoso'
import { usePDFStore } from '@/store/pdfStore'
import PDFPage from './PDFPage'
import PDFToolbar from './PDFToolbar'
import PDFSidebar from './PDFSidebar'
import SearchPanel from './SearchPanel'
import { useSwipeGesture } from '@/hooks/useSwipeGesture'
import { usePinchZoom } from '@/hooks/usePinchZoom'

export default function PDFViewer() {
  const virtuosoRef = useRef<VirtuosoHandle>(null)
  const viewerRef = useRef<HTMLDivElement>(null)
  const { document, scale, currentPage, setCurrentPage, loadDocument, viewMode, bookmarks, isLoading, error, clearError } = usePDFStore()
  const [pageFlipDirection, setPageFlipDirection] = useState<'next' | 'prev' | null>(null)
  const [showProgressTooltip, setShowProgressTooltip] = useState(false)

  const scrollToPage = useCallback(
    (pageNumber: number, direction?: 'next' | 'prev') => {
      if (direction) {
        setPageFlipDirection(direction)
        setTimeout(() => setPageFlipDirection(null), 600)
      }
      if (viewMode === 'spread') {
        // In spread view, scroll to even pages (left page of spread)
        const targetIndex = pageNumber % 2 === 0 ? pageNumber - 1 : pageNumber - 2
        virtuosoRef.current?.scrollToIndex({
          index: Math.max(0, targetIndex),
          align: 'start',
          behavior: 'smooth',
        })
      } else {
        virtuosoRef.current?.scrollToIndex({
          index: pageNumber - 1,
          align: 'start',
          behavior: 'smooth',
        })
      }
    },
    [viewMode]
  )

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

  // Swipe gesture handler
  const handleSwipe = useCallback(
    (direction: 'left' | 'right') => {
      if (!document) return
      if (direction === 'left' && currentPage < document.numPages) {
        scrollToPage(currentPage + 1, 'next')
      } else if (direction === 'right' && currentPage > 1) {
        scrollToPage(currentPage - 1, 'prev')
      }
    },
    [document, currentPage, scrollToPage]
  )

  const renderPage = useCallback(
    (index: number) => {
      if (!document) return null
      if (viewMode === 'spread' && index % 2 === 0 && index + 1 < document.numPages) {
        // Render two pages side by side
        return (
          <div className="flex gap-6 justify-center items-start my-6">
            <PDFPage
              pageNumber={index + 1}
              scale={scale}
              flipDirection={pageFlipDirection}
              isBookmarked={bookmarks.includes(index + 1)}
            />
            <PDFPage
              pageNumber={index + 2}
              scale={scale}
              flipDirection={pageFlipDirection}
              isBookmarked={bookmarks.includes(index + 2)}
            />
          </div>
        )
      }
      return (
        <PDFPage
          pageNumber={index + 1}
          scale={scale}
          flipDirection={pageFlipDirection}
          isBookmarked={bookmarks.includes(index + 1)}
        />
      )
    },
    [document, viewMode, scale, pageFlipDirection, bookmarks]
  )

  useSwipeGesture(viewerRef, handleSwipe)
  usePinchZoom(viewerRef)

  // Show loading state
  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center p-16 max-w-lg animate-fade-in">
          <div className="mb-8">
            <div className="animate-spin rounded-full h-24 w-24 mx-auto border-8 border-blue-500 dark:border-blue-400 border-t-transparent" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-3">
            Loading PDF...
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Please wait while we process your document
          </p>
        </div>
      </div>
    )
  }

  if (!document) {
    return (
      <div
        className="h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800"
        onDrop={handleFileDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        <div className="text-center p-16 max-w-lg animate-fade-in">
          {/* Error Message */}
          {error && (
            <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-700 rounded-lg">
              <div className="flex items-start gap-3">
                <svg
                  className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div className="flex-1 text-left">
                  <h3 className="font-semibold text-red-800 dark:text-red-200 mb-1">
                    Failed to Load PDF
                  </h3>
                  <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                  <button
                    onClick={clearError}
                    className="mt-3 text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 underline"
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          )}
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

  const totalItems = document ? (viewMode === 'spread' ? Math.ceil(document.numPages / 2) : document.numPages) : 0

  const readingProgress = document ? (currentPage / document.numPages) * 100 : 0

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 sepia:bg-[#F4E8D8] overflow-hidden">
      {/* Reading Progress Bar */}
      <div
        className="reading-progress-bar"
        style={{ transform: `scaleX(${readingProgress / 100})` }}
        onMouseEnter={() => setShowProgressTooltip(true)}
        onMouseLeave={() => setShowProgressTooltip(false)}
      />
      {/* Progress Tooltip */}
      <div className={`progress-tooltip ${showProgressTooltip ? 'show' : ''}`}>
        Page {currentPage} of {document.numPages} ({Math.round(readingProgress)}%)
      </div>
      <PDFSidebar onPageClick={scrollToPage} currentPage={currentPage} />
      <div className="flex-1 flex flex-col min-w-0">
        <PDFToolbar onPageChange={(page) => scrollToPage(page)} currentPage={currentPage} totalPages={document.numPages} />
        <SearchPanel />
        <div ref={viewerRef} className="flex-1 overflow-hidden relative">
          <Virtuoso
            ref={virtuosoRef}
            totalCount={totalItems}
            itemContent={(index) => renderPage(viewMode === 'spread' ? index * 2 : index)}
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
