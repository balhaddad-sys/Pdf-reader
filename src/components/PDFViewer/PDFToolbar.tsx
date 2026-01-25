import { ZoomIn, ZoomOut, RotateCw, ChevronLeft, ChevronRight, Highlighter, Pencil,
         StickyNote, Square, Search, Sidebar } from 'lucide-react'
import { usePDFStore } from '@/store/pdfStore'
import { useAnnotationStore } from '@/store/annotationStore'

interface PDFToolbarProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export default function PDFToolbar({ currentPage, totalPages, onPageChange }: PDFToolbarProps) {
  const { scale, zoomIn, zoomOut, rotateClockwise, toggleSidebar, toggleSearch } = usePDFStore()
  const { activeTool, setActiveTool, activeColor, setActiveColor } = useAnnotationStore()

  const tools = [
    { id: 'highlight' as const, icon: Highlighter, label: 'Highlight' },
    { id: 'drawing' as const, icon: Pencil, label: 'Draw' },
    { id: 'note' as const, icon: StickyNote, label: 'Note' },
    { id: 'rectangle' as const, icon: Square, label: 'Rectangle' },
  ]

  const colors = ['#FFEB3B', '#4CAF50', '#2196F3', '#E91E63', '#FF5722', '#9C27B0']

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border-b shadow-sm">
      <button onClick={toggleSidebar} className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
        <Sidebar className="w-5 h-5" />
      </button>

      <div className="w-px h-6 bg-gray-300" />

      <button onClick={zoomOut} className="p-2 rounded hover:bg-gray-100"><ZoomOut className="w-5 h-5" /></button>
      <span className="px-2 min-w-[60px] text-center text-sm font-medium">{Math.round(scale * 100)}%</span>
      <button onClick={zoomIn} className="p-2 rounded hover:bg-gray-100"><ZoomIn className="w-5 h-5" /></button>

      <div className="w-px h-6 bg-gray-300" />

      <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage <= 1}
              className="p-2 rounded hover:bg-gray-100 disabled:opacity-50">
        <ChevronLeft className="w-5 h-5" />
      </button>
      <input type="number" value={currentPage} min={1} max={totalPages}
             onChange={(e) => onPageChange(parseInt(e.target.value, 10))}
             className="w-12 px-2 py-1 text-center text-sm border rounded" />
      <span className="text-sm text-gray-500">/ {totalPages}</span>
      <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage >= totalPages}
              className="p-2 rounded hover:bg-gray-100 disabled:opacity-50">
        <ChevronRight className="w-5 h-5" />
      </button>

      <div className="w-px h-6 bg-gray-300" />

      <button onClick={rotateClockwise} className="p-2 rounded hover:bg-gray-100">
        <RotateCw className="w-5 h-5" />
      </button>

      <div className="w-px h-6 bg-gray-300" />

      {tools.map(({ id, icon: Icon, label }) => (
        <button key={id} onClick={() => setActiveTool(activeTool === id ? null : id)}
                className={`p-2 rounded ${activeTool === id ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                title={label}>
          <Icon className="w-5 h-5" />
        </button>
      ))}

      {activeTool && (
        <div className="flex items-center gap-1 ml-2">
          {colors.map((color) => (
            <button key={color} onClick={() => setActiveColor(color)}
                    className={`w-6 h-6 rounded-full border-2 ${activeColor === color ? 'border-gray-800 scale-110' : 'border-gray-300'}`}
                    style={{ backgroundColor: color }} />
          ))}
        </div>
      )}

      <div className="flex-1" />

      <button onClick={toggleSearch} className="p-2 rounded hover:bg-gray-100">
        <Search className="w-5 h-5" />
      </button>
    </div>
  )
}
