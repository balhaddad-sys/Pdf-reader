import { ZoomIn, ZoomOut, RotateCw, ChevronLeft, ChevronRight, Highlighter, Pencil,
         StickyNote, Square, Search, Sidebar, Moon, Sun } from 'lucide-react'
import { usePDFStore } from '@/store/pdfStore'
import { useAnnotationStore } from '@/store/annotationStore'
import { useState, useEffect } from 'react'

interface PDFToolbarProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export default function PDFToolbar({ currentPage, totalPages, onPageChange }: PDFToolbarProps) {
  const { scale, zoomIn, zoomOut, rotateClockwise, toggleSidebar, toggleSearch } = usePDFStore()
  const { activeTool, setActiveTool, activeColor, setActiveColor } = useAnnotationStore()
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'))
  }, [])

  const toggleDarkMode = () => {
    const newIsDark = !isDark
    setIsDark(newIsDark)
    document.documentElement.classList.toggle('dark', newIsDark)
  }

  const tools = [
    { id: 'highlight' as const, icon: Highlighter, label: 'Highlight' },
    { id: 'drawing' as const, icon: Pencil, label: 'Draw' },
    { id: 'note' as const, icon: StickyNote, label: 'Note' },
    { id: 'rectangle' as const, icon: Square, label: 'Rectangle' },
  ]

  const colors = ['#FFEB3B', '#4CAF50', '#2196F3', '#E91E63', '#FF5722', '#9C27B0']

  return (
    <div className="toolbar flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <button
        onClick={toggleSidebar}
        className="icon-btn"
        aria-label="Toggle sidebar"
        title="Toggle sidebar (Ctrl+B)"
      >
        <Sidebar className="w-5 h-5" />
      </button>

      <div className="toolbar-divider" />

      {/* Zoom Controls */}
      <div className="flex items-center gap-1">
        <button
          onClick={zoomOut}
          className="icon-btn"
          aria-label="Zoom out"
          title="Zoom out (Ctrl+-)"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <span className="px-3 py-1 min-w-[65px] text-center text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 rounded-md">
          {Math.round(scale * 100)}%
        </span>
        <button
          onClick={zoomIn}
          className="icon-btn"
          aria-label="Zoom in"
          title="Zoom in (Ctrl++)"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
      </div>

      <div className="toolbar-divider" />

      {/* Page Navigation */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="icon-btn disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:scale-100"
          aria-label="Previous page"
          title="Previous page (←)"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <input
          type="number"
          value={currentPage}
          min={1}
          max={totalPages}
          onChange={(e) => onPageChange(parseInt(e.target.value, 10))}
          className="input w-14 px-2 py-1 text-center text-sm"
          aria-label="Current page"
        />
        <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">/ {totalPages}</span>
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="icon-btn disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:scale-100"
          aria-label="Next page"
          title="Next page (→)"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="toolbar-divider" />

      {/* Rotate */}
      <button
        onClick={rotateClockwise}
        className="icon-btn"
        aria-label="Rotate clockwise"
        title="Rotate clockwise (Ctrl+R)"
      >
        <RotateCw className="w-5 h-5" />
      </button>

      <div className="toolbar-divider" />

      {/* Annotation Tools */}
      {tools.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          onClick={() => setActiveTool(activeTool === id ? null : id)}
          className={`annotation-btn ${activeTool === id ? 'active' : ''}`}
          title={label}
          aria-label={label}
          aria-pressed={activeTool === id}
        >
          <Icon className="w-5 h-5" />
        </button>
      ))}

      {/* Color Picker */}
      {activeTool && (
        <div className="flex items-center gap-1.5 ml-2 pl-2 border-l border-gray-300 dark:border-gray-600 animate-fade-in">
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => setActiveColor(color)}
              className={`color-picker-btn ${activeColor === color ? 'selected' : 'border-gray-300 dark:border-gray-600'}`}
              style={{ backgroundColor: color }}
              aria-label={`Select color ${color}`}
              title={`Color: ${color}`}
            />
          ))}
        </div>
      )}

      <div className="flex-1" />

      {/* Dark Mode Toggle */}
      <button
        onClick={toggleDarkMode}
        className="icon-btn"
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={isDark ? 'Light mode' : 'Dark mode'}
      >
        {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      {/* Search */}
      <button
        onClick={toggleSearch}
        className="icon-btn"
        aria-label="Search"
        title="Search (Ctrl+F)"
      >
        <Search className="w-5 h-5" />
      </button>
    </div>
  )
}
