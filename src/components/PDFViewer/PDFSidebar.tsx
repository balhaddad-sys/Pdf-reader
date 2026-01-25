import { useEffect, useRef, useState, memo } from 'react'
import { usePDFStore } from '@/store/pdfStore'

interface PDFSidebarProps {
  currentPage: number
  onPageClick: (page: number) => void
}

export default function PDFSidebar({ currentPage, onPageClick }: PDFSidebarProps) {
  const { document, sidebarOpen } = usePDFStore()
  if (!sidebarOpen || !document) return null

  return (
    <div className="pdf-sidebar w-52 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 overflow-y-auto animate-slide-in">
      <div className="p-3 space-y-2.5">
        <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-1 mb-3">
          Pages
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
      className={`w-full p-1.5 rounded-lg transition-all duration-200 ${
        isActive
          ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/30 shadow-md scale-105'
          : 'hover:bg-gray-200 dark:hover:bg-gray-800 hover:shadow-sm'
      }`}
      aria-label={`Go to page ${pageNumber}`}
      aria-current={isActive ? 'page' : undefined}
    >
      <div className="relative bg-white dark:bg-gray-700 shadow-sm rounded overflow-hidden border border-gray-200 dark:border-gray-600">
        <canvas ref={canvasRef} className="w-full h-auto" />
        {!rendered && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>
      <div className={`mt-1.5 text-xs text-center font-medium ${
        isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'
      }`}>
        {pageNumber}
      </div>
    </button>
  )
})
