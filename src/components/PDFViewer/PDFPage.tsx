import { memo, useCallback, useState } from 'react'
import { usePDFStore } from '@/store/pdfStore'
import { usePDFPage } from '@/hooks/usePDFPage'
import AnnotationLayer from '../Annotations/AnnotationLayer'

interface PDFPageProps {
  pageNumber: number
  scale: number
  flipDirection?: 'next' | 'prev' | null
  isBookmarked?: boolean
}

function PDFPage({ pageNumber, scale, flipDirection, isBookmarked }: PDFPageProps) {
  const document = usePDFStore((state) => state.document?.proxy)
  const rotation = usePDFStore((state) => state.rotation)
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 })

  const { canvasRef, textLayerRef, isRendering } = usePDFPage({
    document: document ?? null,
    pageNumber,
    scale,
    rotation,
  })

  const flipClass = flipDirection === 'next' ? 'page-flip-next' : flipDirection === 'prev' ? 'page-flip-prev' : ''

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setMousePos({ x, y })
  }, [])

  return (
    <div
      className={`pdf-page-container page-curl-effect page-dynamic-light page-spotlight relative mx-auto my-6 ${flipClass}`}
      data-page-number={pageNumber}
      role="region"
      aria-label={`Page ${pageNumber}`}
      onMouseMove={handleMouseMove}
      style={{
        '--mouse-x': `${mousePos.x}%`,
        '--mouse-y': `${mousePos.y}%`,
        '--spotlight-x': `${mousePos.x}%`,
        '--spotlight-y': `${mousePos.y}%`,
      } as React.CSSProperties}
    >
      <canvas ref={canvasRef} className="block rounded-lg" aria-hidden="true" />
      <div
        ref={textLayerRef}
        className="absolute top-0 left-0 select-text"
        style={{ color: 'transparent' }}
      />
      <AnnotationLayer pageNumber={pageNumber} scale={scale} />

      {isRendering && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-800/80 sepia:bg-[#FAF3E6]/90 backdrop-blur-sm rounded-lg" role="status" aria-live="polite">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-10 w-10 border-3 border-blue-500 sepia:border-[#8B6914] border-t-transparent" aria-hidden="true" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 sepia:text-[#2E1C14]">
              Loading page {pageNumber}...
            </span>
          </div>
        </div>
      )}

      {/* Page Number Badge */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-gray-900/75 dark:bg-gray-800/90 sepia:bg-[#2E1C14]/75 text-white text-xs font-semibold rounded-full shadow-md backdrop-blur-sm">
        Page {pageNumber}
      </div>

      {/* Bookmark Indicator */}
      {isBookmarked && (
        <div className="absolute -top-1 right-4 animate-bookmark-pulse" aria-label="Bookmarked page">
          <svg
            className="w-8 h-10 text-red-500 drop-shadow-lg"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
          </svg>
        </div>
      )}
    </div>
  )
}

export default memo(PDFPage)
