import { useRef, useCallback, useEffect, useState, useMemo } from 'react'
import { useAnnotationStore } from '@/store/annotationStore'
import { usePDFStore } from '@/store/pdfStore'
import StickyNote from './StickyNote'

interface AnnotationLayerProps {
  pageNumber: number
  scale: number
}

export default function AnnotationLayer({ pageNumber, scale }: AnnotationLayerProps) {
  const layerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentPath, setCurrentPath] = useState<Array<{x: number; y: number}>>([])

  const { activeTool, activeColor, getPageAnnotations, addAnnotation, updateAnnotation, deleteAnnotation } = useAnnotationStore()
  const annotations = getPageAnnotations(pageNumber)
  const pageInfos = usePDFStore((state) => state.pageInfos)

  // Filter annotations by type
  const stickyNotes = useMemo(() =>
    annotations.filter(a => a.type === 'note'),
    [annotations]
  )

  // Get actual page dimensions
  const canvasSize = useMemo(() => {
    const pageInfo = pageInfos.find((p) => p.pageNumber === pageNumber)
    return pageInfo
      ? { width: pageInfo.dimensions.width, height: pageInfo.dimensions.height }
      : { width: 800, height: 1000 }
  }, [pageInfos, pageNumber])

  const handleClick = useCallback((e: React.MouseEvent) => {
    if (activeTool !== 'note') return
    const rect = layerRef.current?.getBoundingClientRect()
    if (!rect) return

    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    addAnnotation({
      type: 'note',
      pageNumber,
      color: activeColor,
      opacity: 1,
      position: { x: x / scale, y: y / scale },
      content: '',
    })
  }, [activeTool, pageNumber, scale, activeColor, addAnnotation])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!activeTool || activeTool === 'note') return
    const rect = layerRef.current?.getBoundingClientRect()
    if (!rect) return
    setIsDrawing(true)
    setCurrentPath([{ x: (e.clientX - rect.left) / scale, y: (e.clientY - rect.top) / scale }])
  }, [activeTool, scale])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDrawing || !activeTool) return
    const rect = layerRef.current?.getBoundingClientRect()
    if (!rect) return
    setCurrentPath((prev) => [...prev, { x: (e.clientX - rect.left) / scale, y: (e.clientY - rect.top) / scale }])
  }, [isDrawing, activeTool, scale])

  const handleMouseUp = useCallback(() => {
    if (!isDrawing || currentPath.length < 2) {
      setIsDrawing(false)
      setCurrentPath([])
      return
    }

    if (activeTool === 'drawing') {
      addAnnotation({ type: 'drawing', pageNumber, color: activeColor, opacity: 1, paths: currentPath, strokeWidth: 2 })
    } else if (activeTool === 'rectangle') {
      const minX = Math.min(...currentPath.map((p) => p.x))
      const minY = Math.min(...currentPath.map((p) => p.y))
      const maxX = Math.max(...currentPath.map((p) => p.x))
      const maxY = Math.max(...currentPath.map((p) => p.y))
      addAnnotation({ type: 'rectangle', pageNumber, color: activeColor, opacity: 0.3,
        bounds: { x: minX, y: minY, width: maxX - minX, height: maxY - minY } })
    }
    setIsDrawing(false)
    setCurrentPath([])
  }, [isDrawing, currentPath, activeTool, pageNumber, activeColor, addAnnotation])

  const handleStickyNoteUpdate = useCallback((id: string, text: string, x: number, y: number) => {
    updateAnnotation(id, {
      content: text,
      position: { x, y },
    })
  }, [updateAnnotation])

  const handleStickyNoteDelete = useCallback((id: string) => {
    deleteAnnotation(id)
  }, [deleteAnnotation])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    annotations.forEach((annotation) => {
      ctx.save()
      ctx.scale(scale, scale)

      if (annotation.type === 'highlight' && annotation.rects) {
        ctx.fillStyle = annotation.color
        ctx.globalAlpha = annotation.opacity
        annotation.rects.forEach((rect) => ctx.fillRect(rect.x, rect.y, rect.width, rect.height))
      }

      if (annotation.type === 'drawing' && annotation.paths) {
        ctx.strokeStyle = annotation.color
        ctx.lineWidth = annotation.strokeWidth || 2
        ctx.lineCap = 'round'
        ctx.beginPath()
        annotation.paths.forEach((point, i) => {
          if (i === 0) ctx.moveTo(point.x, point.y)
          else ctx.lineTo(point.x, point.y)
        })
        ctx.stroke()
      }

      if (annotation.type === 'rectangle' && annotation.bounds) {
        ctx.fillStyle = annotation.color
        ctx.globalAlpha = annotation.opacity
        ctx.fillRect(annotation.bounds.x, annotation.bounds.y, annotation.bounds.width, annotation.bounds.height)
      }

      ctx.restore()
    })

    if (currentPath.length > 0 && activeTool === 'drawing') {
      ctx.save()
      ctx.scale(scale, scale)
      ctx.strokeStyle = activeColor
      ctx.lineWidth = 2
      ctx.lineCap = 'round'
      ctx.beginPath()
      currentPath.forEach((point, i) => {
        if (i === 0) ctx.moveTo(point.x, point.y)
        else ctx.lineTo(point.x, point.y)
      })
      ctx.stroke()
      ctx.restore()
    }
  }, [annotations, currentPath, scale, activeTool, activeColor])

  return (
    <div
      ref={layerRef}
      className={`absolute inset-0 ${activeTool ? (activeTool === 'note' ? 'cursor-pointer' : 'cursor-crosshair') : 'pointer-events-none'}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={handleClick}
    >
      <canvas ref={canvasRef} width={canvasSize.width * scale} height={canvasSize.height * scale} className="absolute inset-0" />

      {/* Render Sticky Notes */}
      {stickyNotes.map((note) => (
        <StickyNote
          key={note.id}
          id={note.id}
          initialX={(note.position?.x || 0) * scale}
          initialY={(note.position?.y || 0) * scale}
          initialText={note.content || ''}
          color={note.color === '#FFEB3B' ? 'yellow' :
                 note.color === '#E91E63' ? 'pink' :
                 note.color === '#2196F3' ? 'blue' :
                 note.color === '#4CAF50' ? 'green' :
                 note.color === '#9C27B0' ? 'purple' : 'yellow'}
          onUpdate={handleStickyNoteUpdate}
          onDelete={handleStickyNoteDelete}
        />
      ))}
    </div>
  )
}
