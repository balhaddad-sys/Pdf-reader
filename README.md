# Professional PDF Reader

A high-performance, feature-rich PDF reader built with React, TypeScript, and PDF.js. Optimized for viewing, annotating, and searching PDF documents in the browser.

## Features

- **PDF Viewing**: Fast rendering with virtualized scrolling for large documents
- **Navigation**: Page thumbnails, jump to page, keyboard shortcuts
- **Zoom & Rotate**: Multiple zoom levels (50%-400%) and 90° rotation
- **Full-Text Search**: Search across entire documents with match highlighting
- **Annotations**:
  - Highlighting
  - Freehand drawing
  - Sticky notes
  - Rectangle annotations
  - 6 color options
  - Persistent storage (localStorage)
- **Dark Mode**: Automatic system preference detection
- **Keyboard Shortcuts**: Extensive keyboard navigation support
- **Responsive**: Works on desktop and tablet devices

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + F` | Open search |
| `Ctrl/Cmd + B` | Toggle sidebar |
| `Ctrl/Cmd + +/-` | Zoom in/out |
| `R` | Rotate page |
| `H` | Highlight tool |
| `D` | Drawing tool |
| `N` | Note tool |
| `Arrow Keys` | Navigate pages |
| `PageUp/PageDown` | Previous/Next page |
| `Home/End` | First/Last page |
| `Esc` | Close panels |

## Tech Stack

- React 19 + TypeScript
- PDF.js (Mozilla's PDF rendering engine)
- Virtuoso (Virtualized scrolling)
- Zustand (State management)
- Tailwind CSS 3 (Styling)
- Lucide React (Icons)
- Vite (Build tool)

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## GitHub Pages Deployment

### Automatic Deployment (Recommended)

1. **Enable GitHub Pages**:
   - Go to your repository Settings
   - Navigate to Pages (under "Code and automation")
   - Set Source to "GitHub Actions"

2. **Deploy**:
   - Merge this branch to `main`
   - GitHub Actions will automatically build and deploy
   - Your app will be available at: `https://[username].github.io/Pdf-reader/`

### Manual Deployment

```bash
# Build the project
npm run build

# The dist/ folder contains the built files
# Deploy the dist/ folder to your hosting service
```

## Configuration

The application is configured for GitHub Pages deployment with the base URL `/Pdf-reader/`. If you're deploying elsewhere or renaming the repository:

1. Update `vite.config.ts`:
```typescript
export default defineConfig({
  base: '/your-repo-name/', // Change this
  // ...
})
```

2. Rebuild the application:
```bash
npm run build
```

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## License

MIT

## Credits

Built with [PDF.js](https://mozilla.github.io/pdf.js/) by Mozilla
