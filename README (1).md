# Compliance Document Reader

A premium, professional-grade PDF reader with annotations, highlighting, and document management. **All documents stay on your device** - nothing is uploaded.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![PWA Ready](https://img.shields.io/badge/PWA-ready-brightgreen.svg)

## ✨ Features

### Document Library
- **My Documents**: Browse all saved PDFs with thumbnails
- **Recent Documents**: Quick access to recently opened files
- **Annotated Filter**: Find documents with annotations
- **Search**: Find documents by filename
- **Drag & Drop**: Drop PDFs anywhere to import

### Annotation Tools
- **Pen Tool**: Free-hand drawing with smoothing
- **Highlighter**: Semi-transparent highlighting
- **Text Comments**: Add notes anchored to locations
- **Shapes**: Rectangle annotation tool
- **Eraser**: Remove annotations easily
- **Undo/Redo**: Full history support (Ctrl+Z / Ctrl+Y)

### Professional Features
- **Auto-save**: Changes saved automatically to IndexedDB
- **Coordinate Normalization**: Annotations never drift at any zoom level
- **Thumbnail Navigation**: Visual page navigation panel
- **In-Document Search**: Find text across all pages
- **Multiple Export Options**:
  - Export annotated PDF
  - Export annotations as JSON
  - Export comments as CSV

### Premium UX
- **Pinch-to-zoom**: Natural mobile gestures
- **Ctrl/Cmd + Scroll**: Desktop zoom
- **Fit Width / Fit Page**: Smart zoom modes
- **Page Swipe**: Swipe left/right to navigate
- **Keyboard Shortcuts**: V, P, H, T, R, E for tools
- **Dark Theme**: Professional dark interface

### Privacy First
- 🔒 **100% Local Storage**: All data in IndexedDB
- 🔒 **No Server Uploads**: Documents never leave your device
- 🔒 **SHA-256 Hashing**: Duplicate detection without filenames
- 🔒 **PWA Offline**: Works without internet

## 🚀 Quick Start

### Option 1: GitHub Pages
1. Fork this repository
2. Go to Settings → Pages
3. Select "Deploy from a branch" → main → root
4. Access at `https://yourusername.github.io/pdf-reader`

### Option 2: Local Development
```bash
# Clone the repository
git clone https://github.com/yourusername/pdf-reader.git
cd pdf-reader

# Serve with any static file server
npx serve .
# or
python -m http.server 8000
# or
php -S localhost:8000
```

### Option 3: Deploy to Netlify/Vercel
Simply connect your GitHub repo - no build step required!

## 📁 Project Structure

```
pdf-reader/
├── index.html          # Main application
├── manifest.json       # PWA manifest
├── sw.js              # Service worker for offline
├── css/
│   └── styles.css     # All styles
└── js/
    ├── storage.js     # IndexedDB persistence layer
    └── app.js         # Main application logic
```

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `V` | Select tool |
| `P` | Pen tool |
| `H` | Highlighter |
| `T` | Text comment |
| `R` | Rectangle |
| `E` | Eraser |
| `←` / `→` | Previous/Next page |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Ctrl+F` | Search |
| `Escape` | Select tool / Close search |
| `Delete` | Delete selected |

## 🔧 Technical Details

### Browser Support
- Chrome 80+
- Firefox 75+
- Safari 13.1+
- Edge 80+

### Storage
- **IndexedDB**: Documents, annotations, viewer state
- **Typical Usage**: ~5-50MB per document (depends on annotations)
- **Quota**: Typically 50% of available disk space

### Libraries Used
- [PDF.js](https://mozilla.github.io/pdf.js/) - PDF rendering
- [Fabric.js](http://fabricjs.com/) - Canvas annotations
- [jsPDF](https://github.com/parallax/jsPDF) - PDF export

## 📝 License

MIT License - feel free to use for personal or commercial projects.

## 🤝 Contributing

Contributions welcome! Please feel free to submit a Pull Request.

## 🙏 Acknowledgments

- PDF.js team at Mozilla
- Fabric.js contributors
- jsPDF maintainers
