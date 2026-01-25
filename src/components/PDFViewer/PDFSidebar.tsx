import { useEffect, useRef, useState, memo } from 'react'
import { usePDFStore } from '@/store/pdfStore'

interface PDFSidebarProps {
  currentPage: number
  onPageClick: (page: number) => void
}

export default function PDFSidebar({ currentPage, onPageClick }: PDFSidebarProps) {
  const { document, sidebarOpen, bookmarks } = usePDFStore()
  if (!sidebarOpen || !document) return null

  return (
    <div className="pdf-sidebar w-52 bg-gray-50 dark:bg-gray-900 sepia:bg-[#EFE2CC] border-r border-gray-200 dark:border-gray-700 sepia:border-[#D4C4B0] overflow-y-auto animate-slide-in">
      <div className="p-3 space-y-2.5">
        {/* Bookmarks Section */}
        {bookmarks.length > 0 && (
          <>
            <div className="mb-4">
              <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 sepia:text-[#6B5244] uppercase tracking-wider px-1 mb-2 flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
                </svg>
                Bookmarks
              </h2>
              <div className="space-y-1.5">
                {bookmarks.map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => onPageClick(pageNum)}
                    className={`w-full p-2 rounded-lg transition-all text-sm font-medium ${
                      currentPage === pageNum
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 sepia:bg-[#8B6914]/20 sepia:text-[#8B6914]'
                        : 'bg-white dark:bg-gray-800 sepia:bg-[#FAF3E6] text-gray-700 dark:text-gray-300 sepia:text-[#2E1C14] hover:bg-gray-100 dark:hover:bg-gray-700 sepia:hover:bg-[#F4E8D8]'
                    }`}
                  >
                    Page {pageNum}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-px bg-gray-300 dark:bg-gray-700 sepia:bg-[#D4C4B0] my-3" />
          </>
        )}

        {/* Pages Section */}
        <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 sepia:text-[#6B5244] uppercase tracking-wider px-1 mb-3">
          All Pages
        </h2>
        {Array.from({ length: document.numPages }, (_, i) => (
          <ThumbnailItem key={i + 1} pageNumber={i + 1} isActive={currentPage === i + 1}
                         onClick={() => onPageClick(i + 1)} />
        ))}
      </div>
    </div>
  )
}

const ThumbnailItem = memo(function ThumbnailItem({ pageNumber, isActive, onClick }:
  { pageNumber: number; isActive: boolean; onClick: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [rendered, setRendered] = useState(false)
  const document = usePDFStore((state) => state.document?.proxy)
  const bookmarks = usePDFStore((state) => state.bookmarks)
  const isBookmarked = bookmarks.includes(pageNumber)

  useEffect(() => {
    if (!document || !canvasRef.current || rendered) return
    let cancelled = false

    const render = async () => {
      const page = await document.getPage(pageNumber)
      if (cancelled || !canvasRef.current) return

      const scale = 150 / page.getViewport({ scale: 1 }).width
      const viewport = page.getViewport({ scale })
      const canvas = canvasRef.current
      canvas.width = viewport.width
      canvas.height = viewport.height

      const context = canvas.getContext('2d')
      if (context) {
        await page.render({ canvasContext: context, viewport, canvas }).promise
        if (!cancelled) setRendered(true)
      }
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { render(); observer.disconnect() }
    }, { rootMargin: '100px' })

    if (canvasRef.current) observer.observe(canvasRef.current)
    return () => { cancelled = true; observer.disconnect() }
  }, [document, pageNumber, rendered])

  return (
    <button
      onClick={onClick}
      className={`w-full p-1.5 rounded-lg transition-all duration-200 relative ${
        isActive
          ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/30 sepia:bg-[#8B6914]/20 shadow-md scale-105'
          : 'hover:bg-gray-200 dark:hover:bg-gray-800 sepia:hover:bg-[#F4E8D8] hover:shadow-sm'
      }`}
      aria-label={`Go to page ${pageNumber}`}
      aria-current={isActive ? 'page' : undefined}
    >
      <div className="relative bg-white dark:bg-gray-700 sepia:bg-[#FAF3E6] shadow-sm rounded overflow-hidden border border-gray-200 dark:border-gray-600 sepia:border-[#D4C4B0]">
        <canvas ref={canvasRef} className="w-full h-auto" />
        {!rendered && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 sepia:bg-[#EFE2CC]">
            <div className="w-5 h-5 border-2 border-blue-500 sepia:border-[#8B6914] border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        {/* Bookmark indicator on thumbnail */}
        {isBookmarked && (
          <div className="absolute -top-0.5 -right-0.5">
            <svg className="w-5 h-6 text-red-500 drop-shadow" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
            </svg>
          </div>
        )}
      </div>
      <div className={`mt-1.5 text-xs text-center font-medium ${
        isActive ? 'text-blue-600 dark:text-blue-400 sepia:text-[#8B6914]' : 'text-gray-600 dark:text-gray-400 sepia:text-[#4A3426]'
      }`}>
        {pageNumber}
      </div>
    </button>
  )
})
