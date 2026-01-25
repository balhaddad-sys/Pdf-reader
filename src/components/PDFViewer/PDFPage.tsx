import { memo } from 'react'
import { usePDFStore } from '@/store/pdfStore'
import { usePDFPage } from '@/hooks/usePDFPage'
import AnnotationLayer from '../Annotations/AnnotationLayer'

interface PDFPageProps {
  pageNumber: number
  scale: number
}

function PDFPage({ pageNumber, scale }: PDFPageProps) {
  const document = usePDFStore((state) => state.document?.proxy)
  const rotation = usePDFStore((state) => state.rotation)

  const { canvasRef, textLayerRef, isRendering } = usePDFPage({
    document: document ?? null,
    pageNumber,
    scale,
    rotation,
  })

  return (
    <div
      className="pdf-page-container relative mx-auto my-6"
      data-page-number={pageNumber}
      role="region"
      aria-label={`Page ${pageNumber}`}
    >
      <canvas ref={canvasRef} className="block rounded-sm" />
      <div
        ref={textLayerRef}
        className="absolute top-0 left-0 select-text"
        style={{ color: 'transparent' }}
      />
      <AnnotationLayer pageNumber={pageNumber} scale={scale} />

      {isRendering && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-sm">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-10 w-10 border-3 border-blue-500 border-t-transparent" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Loading page {pageNumber}...
            </span>
          </div>
        </div>
      )}

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-gray-900/75 dark:bg-gray-800/90 text-white text-xs font-semibold rounded-full shadow-md backdrop-blur-sm">
        Page {pageNumber}
      </div>
    </div>
  )
}

export default memo(PDFPage)
