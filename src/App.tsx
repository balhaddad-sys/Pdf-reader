import { useEffect } from 'react'
import PDFViewer from './components/PDFViewer'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { usePDFStore } from './store/pdfStore'

export default function App() {
  useKeyboardShortcuts()
  const { theme, useSerifFont } = usePDFStore()

  useEffect(() => {
    console.log('PDF Reader App mounted successfully')
    console.log('Base URL:', import.meta.env.BASE_URL)

    // Apply theme
    document.documentElement.classList.remove('light', 'dark', 'sepia')
    document.documentElement.classList.add(theme)
  }, [theme])

  useEffect(() => {
    // Apply serif font
    document.body.classList.toggle('serif-font', useSerifFont)
  }, [useSerifFont])

  return (
    <div className="h-screen overflow-hidden bg-gray-100 dark:bg-gray-900">
      <PDFViewer />
    </div>
  )
}
