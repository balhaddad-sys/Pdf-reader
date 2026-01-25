import { useState, useEffect } from 'react'
import { ZoomIn, ZoomOut, RotateCw, ChevronLeft, ChevronRight, Highlighter, Pencil,
         StickyNote, Square, Search, Sidebar, Bookmark, BookOpen, BookMarked, Type } from 'lucide-react'
import { usePDFStore } from '@/store/pdfStore'
import { useAnnotationStore } from '@/store/annotationStore'
import type { Theme } from '@/store/pdfStore'

interface PDFToolbarProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export default function PDFToolbar({ currentPage, totalPages, onPageChange }: PDFToolbarProps) {
  const {
    scale,
    zoomIn,
    zoomOut,
    rotateClockwise,
    toggleSidebar,
    toggleSearch,
    theme,
    setTheme,
    viewMode,
    setViewMode,
    bookmarks,
    toggleBookmark,
    useSerifFont,
    toggleSerifFont,
  } = usePDFStore()
  const { activeTool, setActiveTool, activeColor, setActiveColor } = useAnnotationStore()
  const [zoomAnimation, setZoomAnimation] = useState<'in' | 'out' | null>(null)

  const cycleTheme = () => {
    const themes: Theme[] = ['light', 'sepia', 'dark']
    const currentIndex = themes.indexOf(theme)
    const nextTheme = themes[(currentIndex + 1) % themes.length]
    setTheme(nextTheme)
  }

  const handleZoomIn = () => {
    zoomIn()
    setZoomAnimation('in')
  }

  const handleZoomOut = () => {
    zoomOut()
    setZoomAnimation('out')
  }

  useEffect(() => {
    if (zoomAnimation) {
      const timer = setTimeout(() => setZoomAnimation(null), 400)
      return () => clearTimeout(timer)
    }
  }, [zoomAnimation])

  const isBookmarked = bookmarks.includes(currentPage)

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
        className="icon-btn glow-effect"
        aria-label="Toggle sidebar"
        title="Toggle sidebar (Ctrl+B)"
      >
        <Sidebar className="w-5 h-5" />
      </button>

      <div className="toolbar-divider" />

      {/* Zoom Controls */}
      <div className="zoom-slider-container flex items-center gap-2">
        <button
          onClick={handleZoomOut}
          className={`icon-btn glow-effect ${zoomAnimation === 'out' ? 'animate-zoom-pulse' : ''}`}
          aria-label="Zoom out"
          title="Zoom out (Ctrl+-)"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <input
          type="range"
          min="25"
          max="500"
          value={Math.round(scale * 100)}
          onChange={(e) => {
            const newScale = parseInt(e.target.value, 10) / 100
            usePDFStore.getState().setScale(newScale)
          }}
          className="zoom-slider zoom-magnify-effect"
          style={{
            background: `linear-gradient(to right, var(--color-accent) 0%, var(--color-accent) ${((scale - 0.25) / (5 - 0.25)) * 100}%, var(--color-border) ${((scale - 0.25) / (5 - 0.25)) * 100}%, var(--color-border) 100%)`
          }}
          aria-label="Zoom level"
          title={`Zoom: ${Math.round(scale * 100)}%`}
        />
        <span className={`px-3 py-1 min-w-[65px] text-center text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 rounded-md ${zoomAnimation ? 'animate-zoom-pulse' : ''}`}>
          {Math.round(scale * 100)}%
        </span>
        <button
          onClick={handleZoomIn}
          className={`icon-btn glow-effect ${zoomAnimation === 'in' ? 'animate-zoom-pulse' : ''}`}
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
          className="icon-btn glow-effect disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:scale-100"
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
          className="input w-14 px-2 py-1 text-center text-sm glow-effect"
          aria-label="Current page"
        />
        <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">/ {totalPages}</span>
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="icon-btn glow-effect disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:scale-100"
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
        className="icon-btn glow-effect"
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

      {/* Bookmark Current Page */}
      <button
        onClick={() => toggleBookmark(currentPage)}
        className={`icon-btn glow-effect ${isBookmarked ? 'active' : ''}`}
        aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
        title={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
      >
        {isBookmarked ? <BookMarked className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
      </button>

      {/* View Mode Toggle */}
      <button
        onClick={() => setViewMode(viewMode === 'single' ? 'spread' : 'single')}
        className={`icon-btn glow-effect ${viewMode === 'spread' ? 'active' : ''}`}
        aria-label={viewMode === 'single' ? 'Switch to spread view' : 'Switch to single view'}
        title={viewMode === 'single' ? 'Spread view' : 'Single view'}
      >
        <BookOpen className="w-5 h-5" />
      </button>

      {/* Serif Font Toggle */}
      <button
        onClick={toggleSerifFont}
        className={`icon-btn glow-effect ${useSerifFont ? 'active' : ''}`}
        aria-label={useSerifFont ? 'Switch to sans-serif' : 'Switch to serif font'}
        title={useSerifFont ? 'Sans-serif font' : 'Serif font'}
      >
        <Type className="w-5 h-5" />
      </button>

      <div className="toolbar-divider" />

      {/* Theme Toggle */}
      <button
        onClick={cycleTheme}
        className="icon-btn glow-effect"
        aria-label="Change theme"
        title={`Current: ${theme} (click to cycle)`}
      >
        <div className="flex items-center gap-1">
          {theme === 'light' && (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          )}
          {theme === 'sepia' && (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 2H5a2 2 0 00-2 2v16a2 2 0 002 2h14a2 2 0 002-2V4a2 2 0 00-2-2zm-7 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm6 14H6v-1c0-2 4-3.1 6-3.1s6 1.1 6 3.1v1z" />
            </svg>
          )}
          {theme === 'dark' && (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
            </svg>
          )}
        </div>
      </button>

      {/* Search */}
      <button
        onClick={toggleSearch}
        className="icon-btn glow-effect"
        aria-label="Search"
        title="Search (Ctrl+F)"
      >
        <Search className="w-5 h-5" />
      </button>
    </div>
  )
}
