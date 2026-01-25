import { useState, useCallback, useRef } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import type { PDFDocument, PageInfo } from '@/types/pdf'

pdfjsLib.GlobalWorkerOptions.workerSrc = `${import.meta.env.BASE_URL}pdf.worker.min.js`

export function usePDFDocument() {
  const [document, setDocument] = useState<PDFDocument | null>(null)
  const [pageInfos, setPageInfos] = useState<PageInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const loadingTaskRef = useRef<pdfjsLib.PDFDocumentLoadingTask | null>(null)

  const loadDocument = useCallback(async (source: string | ArrayBuffer) => {
    if (loadingTaskRef.current) loadingTaskRef.current.destroy()
    setLoading(true)
    setError(null)

    try {
      const loadingTask = pdfjsLib.getDocument({
        data: source instanceof ArrayBuffer ? source : undefined,
        url: typeof source === 'string' ? source : undefined,
        cMapUrl: 'https://unpkg.com/pdfjs-dist@latest/cmaps/',
        cMapPacked: true,
      })

      loadingTaskRef.current = loadingTask
      const proxy = await loadingTask.promise
      const metadata = await proxy.getMetadata()

      const infos: PageInfo[] = []
      let offsetY = 0

      for (let i = 1; i <= proxy.numPages; i++) {
        const page = await proxy.getPage(i)
        const viewport = page.getViewport({ scale: 1 })
        infos.push({
          pageNumber: i,
          dimensions: { width: viewport.width, height: viewport.height, rotation: page.rotate },
          offsetY,
        })
        offsetY += viewport.height + 16
      }

      setDocument({
        proxy,
        numPages: proxy.numPages,
        metadata: {
          title: (metadata?.info as Record<string, unknown>)?.Title as string,
          author: (metadata?.info as Record<string, unknown>)?.Author as string,
        },
      })
      setPageInfos(infos)
    } catch (err) {
      if (err instanceof Error) setError(err)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const closeDocument = useCallback(() => {
    document?.proxy.destroy()
    loadingTaskRef.current?.destroy()
    setDocument(null)
    setPageInfos([])
  }, [document])

  return { document, pageInfos, loading, error, loadDocument, closeDocument }
}
