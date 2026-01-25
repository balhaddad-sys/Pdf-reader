import { useEffect } from 'react'
import PDFViewer from './components/PDFViewer'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'

export default function App() {
  useKeyboardShortcuts()

  useEffect(() => {
    console.log('PDF Reader App mounted successfully')
    console.log('Base URL:', import.meta.env.BASE_URL)
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    document.documentElement.classList.toggle('dark', isDark)

    const listener = (e: MediaQueryListEvent) => {
      document.documentElement.classList.toggle('dark', e.matches)
    }
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', listener)
    return () => window.matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', listener)
  }, [])

  return (
    <div className="h-screen overflow-hidden bg-gray-100 dark:bg-gray-900">
      <PDFViewer />
    </div>
  )
}
