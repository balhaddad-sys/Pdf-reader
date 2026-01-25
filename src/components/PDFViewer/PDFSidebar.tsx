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
    <div className="w-48 bg-gray-50 dark:bg-gray-900 border-r overflow-y-auto">
      <div className="p-2 space-y-2">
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
    <button onClick={onClick}
            className={`w-full p-1 rounded-lg ${isActive ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-200'}`}>
      <div className="relative bg-white shadow rounded overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-auto" />
        {!rendered && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>
      <div className="mt-1 text-xs text-center text-gray-600">{pageNumber}</div>
    </button>
  )
})
