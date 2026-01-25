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
    if (!document?.proxy || !query.trim()) {
      setResults([])
      setIsSearching(false)
      return
    }
    setIsSearching(true)
    const searchResults: SearchResult[] = []
    const searchQuery = query.toLowerCase()

    try {
      for (let i = 1; i <= document.numPages; i++) {
        const page = await document.proxy.getPage(i)
        const textContent = await page.getTextContent()
        let pageText = ''
        textContent.items.forEach((item) => {
          if ('str' in item) pageText += item.str + ' '
        })

        let matchIndex = 0
        let position = pageText.toLowerCase().indexOf(searchQuery)
        while (position !== -1) {
          const contextStart = Math.max(0, position - 20)
          const contextEnd = Math.min(pageText.length, position + query.length + 20)
          searchResults.push({
            pageNumber: i,
            matchIndex,
            text: pageText.slice(contextStart, contextEnd).trim(),
          })
          matchIndex++
          position = pageText.toLowerCase().indexOf(searchQuery, position + 1)
        }
      }
      setResults(searchResults)
      setCurrentIndex(0)
    } catch (error) {
      console.error('Search error:', error)
      setResults([])
    } finally {
      setIsSearching(false)
    }
  }, [document, query])

  useEffect(() => {
    const timer = setTimeout(performSearch, 300)
    return () => clearTimeout(timer)
  }, [performSearch])

  const navigateResult = useCallback((direction: 'prev' | 'next') => {
    if (results.length === 0) return
    setCurrentIndex((prev) => direction === 'next' ? (prev + 1) % results.length : (prev - 1 + results.length) % results.length)
  }, [results.length])

  if (!searchOpen) return null

  return (
    <div className="absolute top-20 right-4 z-50 w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 animate-fade-in">
      <div className="p-4">
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search in document..."
              className="input w-full pl-3 pr-3 py-2.5 text-sm"
              aria-label="Search input"
            />
          </div>
          <button
            onClick={toggleSearch}
            className="icon-btn"
            aria-label="Close search"
            title="Close search (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {results.length > 0 && (
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">
              {currentIndex + 1} of {results.length} {results.length === 1 ? 'match' : 'matches'}
            </span>
            <div className="flex gap-1">
              <button
                onClick={() => navigateResult('prev')}
                className="icon-btn p-1.5"
                aria-label="Previous match"
                title="Previous match"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigateResult('next')}
                className="icon-btn p-1.5"
                aria-label="Next match"
                title="Next match"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        {isSearching && (
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <span>Searching...</span>
            </div>
          </div>
        )}
        {!isSearching && query && results.length === 0 && (
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400">
            No results found
          </div>
        )}
      </div>

      {results.length > 0 && (
        <div className="max-h-64 overflow-y-auto border-t border-gray-200 dark:border-gray-700">
          {results.map((result, index) => (
            <button
              key={`${result.pageNumber}-${result.matchIndex}`}
              onClick={() => setCurrentIndex(index)}
              className={`w-full px-4 py-3 text-left text-sm transition-colors ${
                index === currentIndex
                  ? 'bg-blue-50 dark:bg-blue-900/30 border-l-4 border-blue-500'
                  : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 border-l-4 border-transparent'
              }`}
              aria-label={`Go to match on page ${result.pageNumber}`}
              aria-current={index === currentIndex ? 'true' : undefined}
            >
              <div className={`font-semibold mb-1 ${
                index === currentIndex
                  ? 'text-blue-700 dark:text-blue-400'
                  : 'text-gray-700 dark:text-gray-300'
              }`}>
                Page {result.pageNumber}
              </div>
              <p className="text-gray-600 dark:text-gray-400 truncate text-xs">
                ...{result.text}...
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
