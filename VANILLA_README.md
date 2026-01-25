# Compliance & Instructions PDF Reader
## Vanilla JavaScript Implementation

A sophisticated, professional PDF document reader with full annotation capabilities, realistic paper aesthetics, and export functionality.

---

## Features

✅ **PDF Viewing**
- Load and view PDF documents
- Page navigation (previous/next, jump to page)
- Zoom controls (zoom in/out, fit width, fit page)
- Realistic paper aesthetics with texture and shadows

✅ **Annotation Tools**
- **Pen** - Draw freehand annotations
- **Highlighter** - Highlight text and areas
- **Text Comments** - Add editable text comments
- **Rectangle** - Draw rectangular shapes
- **Eraser** - Remove annotations
- **Select** - Move, resize, and edit annotations

✅ **Customization**
- 5 pen colors (Black, Burgundy, Navy, Forest, Gold)
- 4 highlight colors (Yellow, Green, Blue, Pink)
- 3 stroke widths (Fine, Medium, Bold)

✅ **User Experience**
- Drag and resize annotations
- Delete individual annotations or clear entire page
- Comments panel to view all text comments
- Keyboard shortcuts for quick tool switching
- Export annotated pages as PNG images

---

## Getting Started

### Running the Application

```bash
# Start the development server
npm run serve
```

Then open http://localhost:8080 in your browser.

### Using the Application

1. **Load a PDF**
   - Click "Open PDF" button in the header
   - Select a PDF file from your computer

2. **Navigate Pages**
   - Use Previous/Next buttons
   - Enter page number directly
   - Use keyboard arrows (when not editing)

3. **Annotate**
   - Select a tool from the sidebar
   - Choose a color and stroke width
   - Click and draw/add annotations on the PDF

4. **Edit Annotations**
   - Switch to Select tool (or press V)
   - Click on any annotation to select it
   - Drag to move, resize using corners
   - Press Delete or Backspace to remove

5. **Export**
   - Click "Export" button to download current page as PNG
   - Annotations are merged with the PDF content

---

## Keyboard Shortcuts

| Key | Tool |
|-----|------|
| `V` | Select tool |
| `P` | Pen tool |
| `H` | Highlighter |
| `T` | Text comment |
| `R` | Rectangle |
| `E` | Eraser |
| `Delete` / `Backspace` | Delete selected annotation |
| `Esc` | Return to Select tool |

---

## Project Structure

```
src/
├── index.html          # Main HTML structure
├── css/
│   └── styles.css     # Premium paper aesthetics and UI styles
├── js/
│   └── app.js         # Main application logic
└── assets/            # (Optional) Additional assets
```

---

## Technologies Used

- **PDF.js** (v3.11.174) - PDF rendering
- **Fabric.js** (v5.3.1) - Canvas manipulation and annotations
- **jsPDF** (v2.5.1) - PDF export capabilities
- **Vanilla JavaScript** - No framework dependencies

---

## Design Features

### Realistic Paper Aesthetics
- Layered drop shadows for depth
- Subtle paper texture overlay
- Warm cream color palette
- Professional typography (Cormorant Garamond + Source Sans 3)

### Premium UI
- Dark chrome interface
- Gold accent colors
- Smooth transitions and hover effects
- Custom scrollbars

---

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

---

## Known Limitations

1. **Export** - Currently exports individual pages as PNG. Multi-page PDF export planned for future.
2. **Storage** - Annotations are stored in memory only. Add localStorage or backend for persistence.
3. **Mobile** - Best experienced on desktop. Touch support planned for future.

---

## Future Enhancements

- [ ] Multi-page PDF export
- [ ] Save/Load annotations (JSON)
- [ ] Arrow annotation tool
- [ ] Signature drawing tool
- [ ] Text selection highlighting
- [ ] Undo/Redo functionality
- [ ] Cloud sync/storage
- [ ] Mobile touch support
- [ ] Collaborative annotations

---

## Development

### Building for Production

```bash
npm run build:vanilla
```

This copies all files from `src/` to `dist/` for deployment.

### File Serving

The application uses CDN links for libraries, so it works without a build step. Simply serve the `src/` directory with any static file server:

```bash
# Using live-server (included)
npm run serve

# Using Python
python -m http.server 8080 --directory src

# Using Node.js http-server
npx http-server src -p 8080
```

---

## Credits

Built with modern web technologies and best practices for a professional PDF annotation experience.

**Libraries:**
- PDF.js by Mozilla
- Fabric.js by Fabric.js Team
- jsPDF by Parallax

---

## License

This project is for educational and professional use.

---

## Support

For issues or questions, please refer to the library documentation:
- [PDF.js Documentation](https://mozilla.github.io/pdf.js/)
- [Fabric.js Documentation](http://fabricjs.com/docs/)
- [jsPDF Documentation](https://github.com/parallax/jsPDF)
