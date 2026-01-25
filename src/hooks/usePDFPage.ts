import { useRef, useEffect, useCallback, useState } from 'react'
import type { PDFDocumentProxy, PDFPageProxy, RenderTask } from 'pdfjs-dist'

interface UsePDFPageOptions {
  document: PDFDocumentProxy | null
  pageNumber: number
  scale: number
  rotation?: number
}

export function usePDFPage({ document, pageNumber, scale, rotation = 0 }: UsePDFPageOptions) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const textLayerRef = useRef<HTMLDivElement>(null)
  const renderTaskRef = useRef<RenderTask | null>(null)
  const [isRendering, setIsRendering] = useState(false)
  const [page, setPage] = useState<PDFPageProxy | null>(null)

  useEffect(() => {
    if (!document) return
    let cancelled = false
    document.getPage(pageNumber).then((loadedPage) => {
      if (!cancelled) setPage(loadedPage)
    })
    return () => { cancelled = true }
  }, [document, pageNumber])

  const render = useCallback(async () => {
    if (!page || !canvasRef.current) return
    if (renderTaskRef.current) renderTaskRef.current.cancel()

    setIsRendering(true)
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    if (!context) return

    const viewport = page.getViewport({ scale, rotation: rotation + page.rotate })
    const devicePixelRatio = window.devicePixelRatio || 1

    canvas.width = Math.floor(viewport.width * devicePixelRatio)
    canvas.height = Math.floor(viewport.height * devicePixelRatio)
    canvas.style.width = `${viewport.width}px`
    canvas.style.height = `${viewport.height}px`

    // Clear canvas with white background before scaling
    context.save()
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.restore()

    context.scale(devicePixelRatio, devicePixelRatio)

    try {
      const task = page.render({ canvasContext: context, viewport, canvas })
      renderTaskRef.current = task
      await task.promise
    } catch (err) {
      if (err instanceof Error && err.name !== 'RenderingCancelledException') {
        console.error('Render error:', err)
      }
    } finally {
      setIsRendering(false)
    }
  }, [page, scale, rotation])

  useEffect(() => {
    render()
    return () => { renderTaskRef.current?.cancel() }
  }, [render])

  return { canvasRef, textLayerRef, isRendering, page, render }
}
