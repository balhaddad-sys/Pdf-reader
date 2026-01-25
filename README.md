# Compliance & Instructions PDF Reader

A sophisticated, professional PDF document reader with full annotation capabilities, realistic paper aesthetics, and export functionality. Built with vanilla JavaScript—no frameworks required.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![JavaScript](https://img.shields.io/badge/javascript-vanilla-yellow.svg)

---

## ✨ Features

### 📄 PDF Viewing
- ✅ Load and render PDF documents
- ✅ Multi-page navigation (previous/next, jump to page)
- ✅ Advanced zoom controls (zoom in/out, fit width, fit page)
- ✅ Realistic paper aesthetics with texture and layered shadows
- ✅ Premium dark chrome interface

### 🎨 Annotation Tools
- **Pen** - Draw freehand annotations with customizable colors
- **Highlighter** - Transparent highlighting with multiple colors
- **Text Comments** - Add editable text boxes with background
- **Rectangle** - Draw rectangular shapes for emphasis
- **Eraser** - Remove annotations by clicking on them
- **Select** - Move, resize, and edit existing annotations

### 🎨 Customization Options
- **5 Pen Colors**: Black, Burgundy, Navy, Forest, Gold
- **4 Highlight Colors**: Yellow, Green, Blue, Pink
- **3 Stroke Widths**: Fine (2px), Medium (4px), Bold (8px)

### 💾 User Experience
- Drag and resize annotations intuitively
- Delete individual annotations or clear entire page
- Comments panel to view all text annotations
- Keyboard shortcuts for rapid tool switching
- Export annotated pages as PNG images
- Per-page annotation storage

---

## 🚀 Quick Start

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd Pdf-reader

# Install dependencies
npm install

# Start the development server
npm start
```

The application will be available at **http://localhost:8080**

### Alternative Serving Methods

```bash
# Using Python
python3 -m http.server 8080 --directory src

# Using Node.js http-server
npx http-server src -p 8080
```

---

## 🌐 Live Demo & Deployment

### Live Application
**Access the live app:** https://balhaddad-sys.github.io/Pdf-reader/

### Deploy Your Own

#### Automatic GitHub Pages Deployment
1. Fork or clone this repository
2. Go to **Settings** → **Pages**
3. Set source to **GitHub Actions**
4. Push to `main` or `claude/vanilla-pdf-reader-1rUCT` branch
5. Your app will be live at `https://[username].github.io/Pdf-reader/`

#### Manual Deployment
```bash
# Build for production
npm run build

# Deploy the dist/ folder to any static host:
# - Netlify, Vercel, AWS S3, etc.
```

**See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.**

---

## 📖 How to Use

### 1. **Load a PDF**
   - Click the **"Open PDF"** button in the header
   - Select any PDF file from your computer
   - The document will render with realistic paper aesthetics

### 2. **Navigate Pages**
   - Use **Previous/Next** buttons
   - Enter a page number directly in the input field
   - Use keyboard arrows when not editing text

### 3. **Annotate Your Document**
   - Select a tool from the sidebar (Pen, Highlight, Text, etc.)
   - Choose your preferred color from the color palette
   - Adjust stroke width (Fine, Medium, or Bold)
   - Click and draw on the PDF to create annotations

### 4. **Edit Annotations**
   - Switch to **Select tool** (or press `V`)
   - Click any annotation to select it
   - Drag to move the annotation
   - Use corner handles to resize
   - Press `Delete` or `Backspace` to remove

### 5. **Manage Comments**
   - Click **"Comments"** button to view all text annotations
   - Comments are organized by page number
   - Close the panel when done

### 6. **Export Your Work**
   - Click **"Export"** button to download the current page
   - Annotations are merged with PDF content
   - Exported as high-quality PNG image

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `V` | Select tool |
| `P` | Pen tool |
| `H` | Highlighter |
| `T` | Text comment |
| `R` | Rectangle |
| `E` | Eraser |
| `Delete` / `Backspace` | Delete selected annotation |
| `Esc` | Return to Select tool |

---

## 📁 Project Structure

```
Pdf-reader/
├── src/
│   ├── index.html          # Main application HTML
│   ├── css/
│   │   └── styles.css      # Premium aesthetics and UI styles
│   ├── js/
│   │   └── app.js          # Main application logic
│   └── assets/             # (Optional) Additional assets
├── dist/                   # Build output
├── package.json            # Project dependencies
└── README.md               # This file
```

---

## 🎨 Design Philosophy

### Realistic Paper Aesthetics
- **Layered Shadows**: Multiple shadow layers create depth and realism
- **Paper Texture**: Subtle SVG noise overlay mimics real paper fibers
- **Warm Color Palette**: Cream and warm tones for a premium feel
- **Professional Typography**: Cormorant Garamond + Source Sans 3

### Premium UI Experience
- **Dark Chrome Interface**: Reduces eye strain and highlights content
- **Gold Accent Colors**: Elegant and professional
- **Smooth Transitions**: All interactions feel polished
- **Custom Scrollbars**: Consistent with the design language

---

## 🛠 Technologies Used

| Technology | Version | Purpose |
|------------|---------|---------|
| **PDF.js** | 3.11.174 | PDF rendering engine |
| **Fabric.js** | 5.3.1 | Canvas manipulation for annotations |
| **jsPDF** | 2.5.1 | PDF export capabilities |
| **Vanilla JavaScript** | ES6+ | Core application logic |

**No frameworks. No build step. Just modern web technologies.**

---

## 🌐 Browser Support

- ✅ Chrome (Recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ⚠️ Mobile browsers (limited functionality)

---

## 📝 Development

### Building for Production

```bash
npm run build
```

This copies all files from `src/` to `dist/` for deployment.

### File Serving Notes

The application uses CDN links for external libraries (PDF.js, Fabric.js, jsPDF), so it works without a build step. Simply serve the `src/` directory with any static file server.

---

## 🔄 Current Limitations

1. **Export Format**: Currently exports individual pages as PNG. Multi-page PDF export planned for future releases.
2. **Persistence**: Annotations are stored in memory only. Consider adding localStorage or backend storage for production use.
3. **Mobile Support**: Best experienced on desktop. Touch gestures and mobile optimization planned for future.
4. **Text Selection**: Cannot highlight actual PDF text (only drawing over it). Native text highlighting planned.

---

## 🗺 Roadmap / Future Enhancements

- [ ] Multi-page PDF export with annotations embedded
- [ ] Save/Load annotations (JSON format)
- [ ] Arrow annotation tool
- [ ] Signature drawing tool with save/reuse
- [ ] Native PDF text selection and highlighting
- [ ] Undo/Redo functionality with history
- [ ] Cloud sync and storage integration
- [ ] Mobile touch support and gestures
- [ ] Collaborative real-time annotations
- [ ] Dark mode toggle
- [ ] Custom color picker
- [ ] Annotation search and filtering
- [ ] Print with annotations

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📚 Documentation Links

- [PDF.js Documentation](https://mozilla.github.io/pdf.js/)
- [Fabric.js Documentation](http://fabricjs.com/docs/)
- [jsPDF Documentation](https://github.com/parallax/jsPDF)

---

## 📄 License

This project is licensed under the MIT License. See the LICENSE file for details.

---

## 🙏 Credits

**Libraries:**
- PDF.js by Mozilla Foundation
- Fabric.js by Fabric.js Team
- jsPDF by Parallax

**Fonts:**
- Cormorant Garamond by Google Fonts
- Source Sans 3 by Google Fonts

---

## 💬 Support

For issues, questions, or feature requests, please open an issue on the GitHub repository.

---

<div align="center">

**Built with ❤️ using modern web technologies**

[Report Bug](https://github.com/balhaddad-sys/Pdf-reader/issues) · [Request Feature](https://github.com/balhaddad-sys/Pdf-reader/issues)

</div>
