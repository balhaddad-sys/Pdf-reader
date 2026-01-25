import { useState, useRef, useCallback, useEffect } from 'react'
import { X } from 'lucide-react'

interface StickyNoteProps {
  id: string
  initialX: number
  initialY: number
  initialText?: string
  color?: 'yellow' | 'pink' | 'blue' | 'green' | 'purple'
  onDelete: (id: string) => void
  onUpdate: (id: string, text: string, x: number, y: number) => void
}

export default function StickyNote({
  id,
  initialX,
  initialY,
  initialText = '',
  color = 'yellow',
  onDelete,
  onUpdate,
}: StickyNoteProps) {
  const [text, setText] = useState(initialText)
  const [position, setPosition] = useState({ x: initialX, y: initialY })
  const [isDragging, setIsDragging] = useState(false)
  const noteRef = useRef<HTMLDivElement>(null)
  const dragStartPos = useRef({ x: 0, y: 0 })
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).tagName === 'TEXTAREA') return

    setIsDragging(true)
    dragStartPos.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    }
    e.preventDefault()
  }, [position])

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return

      const newX = e.clientX - dragStartPos.current.x
      const newY = e.clientY - dragStartPos.current.y

      setPosition({ x: newX, y: newY })
    },
    [isDragging]
  )

  const handleMouseUp = useCallback(() => {
    if (isDragging) {
      setIsDragging(false)
      onUpdate(id, text, position.x, position.y)
    }
  }, [isDragging, id, text, position, onUpdate])

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDragging, handleMouseMove, handleMouseUp])

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value
    setText(newText)
    onUpdate(id, newText, position.x, position.y)
  }

  const handleDelete = () => {
    onDelete(id)
  }

  const colorClass = `sticky-note-color-${color}`

  return (
    <div
      ref={noteRef}
      className={`sticky-note ${colorClass} ${isDragging ? 'dragging' : ''}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}
      onMouseDown={handleMouseDown}
    >
      <button
        className="sticky-note-delete"
        onClick={handleDelete}
        aria-label="Delete note"
      >
        <X size={14} />
      </button>
      <textarea
        ref={textareaRef}
        className="sticky-note-input"
        value={text}
        onChange={handleTextChange}
        placeholder="Click to add a note..."
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  )
}
