import { useState, useCallback, useEffect, useRef } from 'react'
import { X, ChevronUp, ChevronDown } from 'lucide-react'
import { usePDFStore } from '@/store/pdfStore'
import type { SearchResult } from '@/types/pdf'

export default function SearchPanel() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isSearching, setIsSearching] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { document, searchOpen, toggleSearch } = usePDFStore()

  useEffect(() => { if (searchOpen) inputRef.current?.focus() }, [searchOpen])

  const performSearch = useCallback(async () => {
    if (!document?.proxy || !query.trim()) { setResults([]); return }
    setIsSearching(true)
    const searchResults: SearchResult[] = []
    const searchQuery = query.toLowerCase()

    try {
      for (let i = 1; i <= document.numPages; i++) {
        const page = await document.proxy.getPage(i)
        const textContent = await page.getTextContent()
        let pageText = ''
        textContent.items.forEach((item) => { if ('str' in item) pageText += item.str })

        let matchIndex = 0
        let position = pageText.toLowerCase().indexOf(searchQuery)
        while (position !== -1) {
          searchResults.push({
            pageNumber: i, matchIndex,
            text: pageText.slice(Math.max(0, position - 20), Math.min(pageText.length, position + query.length + 20)),
          })
          matchIndex++
          position = pageText.toLowerCase().indexOf(searchQuery, position + 1)
        }
      }
    } catch (error) { console.error('Search error:', error) }

    setResults(searchResults)
    setCurrentIndex(0)
    setIsSearching(false)
  }, [document, query])

  useEffect(() => { const timer = setTimeout(performSearch, 300); return () => clearTimeout(timer) }, [performSearch])

  const navigateResult = useCallback((direction: 'prev' | 'next') => {
    if (results.length === 0) return
    setCurrentIndex((prev) => direction === 'next' ? (prev + 1) % results.length : (prev - 1 + results.length) % results.length)
  }, [results.length])

  if (!searchOpen) return null

  return (
    <div className="absolute top-16 right-4 z-50 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border">
      <div className="p-3">
        <div className="flex items-center gap-2">
          <input ref={inputRef} type="text" value={query} onChange={(e) => setQuery(e.target.value)}
                 placeholder="Search in document..." className="flex-1 px-3 py-2 text-sm border rounded-lg" />
          <button onClick={toggleSearch} className="p-2 rounded hover:bg-gray-100"><X className="w-5 h-5" /></button>
        </div>

        {results.length > 0 && (
          <div className="flex items-center justify-between mt-2 text-sm">
            <span className="text-gray-500">{currentIndex + 1} of {results.length} matches</span>
            <div className="flex gap-1">
              <button onClick={() => navigateResult('prev')} className="p-1 rounded hover:bg-gray-100"><ChevronUp className="w-4 h-4" /></button>
              <button onClick={() => navigateResult('next')} className="p-1 rounded hover:bg-gray-100"><ChevronDown className="w-4 h-4" /></button>
            </div>
          </div>
        )}
        {isSearching && <div className="mt-2 text-sm text-gray-500">Searching...</div>}
        {!isSearching && query && results.length === 0 && <div className="mt-2 text-sm text-gray-500">No results found</div>}
      </div>

      {results.length > 0 && (
        <div className="max-h-60 overflow-y-auto border-t">
          {results.map((result, index) => (
            <button key={`${result.pageNumber}-${result.matchIndex}`} onClick={() => setCurrentIndex(index)}
                    className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-100 ${index === currentIndex ? 'bg-blue-50' : ''}`}>
              <div className="font-medium">Page {result.pageNumber}</div>
              <p className="mt-1 text-gray-500 truncate">...{result.text}...</p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
