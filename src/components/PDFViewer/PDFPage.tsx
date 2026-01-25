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
    <div className="relative mx-auto my-4 bg-white shadow-lg" data-page-number={pageNumber}>
      <canvas ref={canvasRef} className="block" />
      <div ref={textLayerRef} className="absolute top-0 left-0" style={{ color: 'transparent' }} />
      <AnnotationLayer pageNumber={pageNumber} scale={scale} />

      {isRendering && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/50">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent" />
        </div>
      )}

      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/60 text-white text-xs rounded">
        {pageNumber}
      </div>
    </div>
  )
}

export default memo(PDFPage)
