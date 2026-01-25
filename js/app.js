// ============================================
// COMPLIANCE PDF READER - MAIN APPLICATION
// ============================================

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ==================== STATE ====================
const state = {
    pdfDoc: null,
    currentPage: 1,
    totalPages: 0,
    scale: 1.5,
    currentTool: 'select',
    currentColor: '#1A1917',
    highlightColor: 'rgba(255,230,102,0.45)',
    strokeWidth: 4,
    fabricCanvases: {}, // Store fabric canvas per page
    annotations: {},    // Store annotation data per page
    comments: [],
    // Mobile state
    isMobile: window.innerWidth <= 768,
    sidebarOpen: false,
    lastTouchDistance: 0,
    touchStartX: 0,
    touchStartY: 0
};

// ==================== DOM ELEMENTS ====================
const elements = {
    fileInput: document.getElementById('file-input'),
    openFileBtn: document.getElementById('open-file-btn'),
    exportBtn: document.getElementById('export-btn'),
    toggleCommentsBtn: document.getElementById('toggle-comments-btn'),
    closeCommentsBtn: document.getElementById('close-comments'),
    commentsPanel: document.getElementById('comments-panel'),
    commentsList: document.getElementById('comments-list'),

    emptyState: document.getElementById('empty-state'),
    documentContainer: document.getElementById('document-container'),
    paperFrame: document.getElementById('paper-frame'),
    pdfCanvas: document.getElementById('pdf-canvas'),
    fabricCanvas: document.getElementById('fabric-canvas'),
    pdfViewport: document.getElementById('pdf-viewport'),

    prevPage: document.getElementById('prev-page'),
    nextPage: document.getElementById('next-page'),
    pageInput: document.getElementById('page-input'),
    totalPagesSpan: document.getElementById('total-pages'),

    zoomIn: document.getElementById('zoom-in'),
    zoomOut: document.getElementById('zoom-out'),
    zoomDisplay: document.getElementById('zoom-display'),
    fitWidth: document.getElementById('fit-width'),
    fitPage: document.getElementById('fit-page'),

    deleteSelected: document.getElementById('delete-selected'),
    clearPage: document.getElementById('clear-page'),

    toolBtns: document.querySelectorAll('.tool-btn'),
    colorSwatches: document.querySelectorAll('.color-swatch:not(.highlight-color)'),
    highlightSwatches: document.querySelectorAll('.color-swatch.highlight-color'),
    strokeBtns: document.querySelectorAll('.stroke-btn'),

    // Mobile elements
    mobileSidebarToggle: document.getElementById('mobile-sidebar-toggle'),
    mobileOverlay: document.getElementById('mobile-overlay'),
    sidebar: document.querySelector('.sidebar')
};

// Fabric.js canvas instance
let fabricCanvas = null;

// ==================== INITIALIZATION ====================
function init() {
    setupEventListeners();
    initFabricCanvas();
}

function initFabricCanvas() {
    fabricCanvas = new fabric.Canvas('fabric-canvas', {
        isDrawingMode: false,
        selection: true,
        preserveObjectStacking: true
    });

    // Free drawing brush settings
    fabricCanvas.freeDrawingBrush.color = state.currentColor;
    fabricCanvas.freeDrawingBrush.width = state.strokeWidth;

    // Object selection styling
    fabric.Object.prototype.set({
        transparentCorners: false,
        cornerColor: '#B8935C',
        cornerStrokeColor: '#B8935C',
        borderColor: '#B8935C',
        cornerSize: 10,
        padding: 5,
        cornerStyle: 'circle'
    });
}

// ==================== EVENT LISTENERS ====================
function setupEventListeners() {
    // File handling
    elements.openFileBtn.addEventListener('click', () => elements.fileInput.click());
    elements.fileInput.addEventListener('change', handleFileSelect);

    // Navigation
    elements.prevPage.addEventListener('click', () => changePage(-1));
    elements.nextPage.addEventListener('click', () => changePage(1));
    elements.pageInput.addEventListener('change', (e) => goToPage(parseInt(e.target.value)));

    // Zoom
    elements.zoomIn.addEventListener('click', () => zoom(0.25));
    elements.zoomOut.addEventListener('click', () => zoom(-0.25));
    elements.fitWidth.addEventListener('click', fitToWidth);
    elements.fitPage.addEventListener('click', fitToPage);

    // Tools
    elements.toolBtns.forEach(btn => {
        btn.addEventListener('click', () => setTool(btn.dataset.tool));
    });

    // Colors
    elements.colorSwatches.forEach(swatch => {
        swatch.addEventListener('click', () => setColor(swatch.dataset.color));
    });

    elements.highlightSwatches.forEach(swatch => {
        swatch.addEventListener('click', () => setHighlightColor(swatch.dataset.color));
    });

    // Stroke width
    elements.strokeBtns.forEach(btn => {
        btn.addEventListener('click', () => setStrokeWidth(parseInt(btn.dataset.width)));
    });

    // Actions
    elements.deleteSelected.addEventListener('click', deleteSelectedObject);
    elements.clearPage.addEventListener('click', clearCurrentPage);
    elements.exportBtn.addEventListener('click', exportPDF);

    // Comments panel
    elements.toggleCommentsBtn.addEventListener('click', toggleComments);
    elements.closeCommentsBtn.addEventListener('click', toggleComments);

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboard);

    // Fabric canvas events
    fabricCanvas.on('mouse:down', handleCanvasMouseDown);
    fabricCanvas.on('object:added', updateCommentsList);
    fabricCanvas.on('object:removed', updateCommentsList);

    // Mobile event listeners
    if (elements.mobileSidebarToggle) {
        elements.mobileSidebarToggle.addEventListener('click', toggleMobileSidebar);
    }
    if (elements.mobileOverlay) {
        elements.mobileOverlay.addEventListener('click', closeMobilePanels);
    }

    // Touch events for mobile gestures
    elements.pdfViewport.addEventListener('touchstart', handleTouchStart, { passive: false });
    elements.pdfViewport.addEventListener('touchmove', handleTouchMove, { passive: false });
    elements.pdfViewport.addEventListener('touchend', handleTouchEnd, { passive: false });

    // Window resize handler
    window.addEventListener('resize', handleResize);

    // Close mobile panels when tool is selected
    elements.toolBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (state.isMobile && state.sidebarOpen) {
                closeMobilePanels();
            }
        });
    });
}

// ==================== PDF LOADING ====================
async function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file || file.type !== 'application/pdf') return;

    try {
        const arrayBuffer = await file.arrayBuffer();
        state.pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        state.totalPages = state.pdfDoc.numPages;
        state.currentPage = 1;

        // Initialize annotations storage for all pages
        for (let i = 1; i <= state.totalPages; i++) {
            state.annotations[i] = null;
        }

        // Update UI
        elements.totalPagesSpan.textContent = state.totalPages;
        elements.pageInput.max = state.totalPages;
        elements.emptyState.style.display = 'none';
        elements.documentContainer.style.display = 'block';

        updateNavButtons();
        await renderPage(state.currentPage);

    } catch (error) {
        console.error('Error loading PDF:', error);
        alert('Error loading PDF. Please try another file.');
    }
}

// ==================== PAGE RENDERING ====================
async function renderPage(pageNum) {
    if (!state.pdfDoc) return;

    // Save current page annotations before switching
    saveCurrentPageAnnotations();

    const page = await state.pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: state.scale });

    // Set PDF canvas dimensions
    const pdfCanvas = elements.pdfCanvas;
    const pdfCtx = pdfCanvas.getContext('2d');
    pdfCanvas.width = viewport.width;
    pdfCanvas.height = viewport.height;

    // Render PDF
    await page.render({
        canvasContext: pdfCtx,
        viewport: viewport
    }).promise;

    // Resize Fabric canvas to match
    fabricCanvas.setWidth(viewport.width);
    fabricCanvas.setHeight(viewport.height);

    // Load annotations for this page
    loadPageAnnotations(pageNum);

    // Update page input
    elements.pageInput.value = pageNum;

    // Update zoom display
    elements.zoomDisplay.textContent = Math.round(state.scale * 100) + '%';
}

// ==================== ANNOTATIONS ====================
function saveCurrentPageAnnotations() {
    if (fabricCanvas && state.currentPage) {
        state.annotations[state.currentPage] = fabricCanvas.toJSON();
    }
}

function loadPageAnnotations(pageNum) {
    fabricCanvas.clear();

    if (state.annotations[pageNum]) {
        fabricCanvas.loadFromJSON(state.annotations[pageNum], () => {
            fabricCanvas.renderAll();
        });
    }
}

// ==================== NAVIGATION ====================
function changePage(delta) {
    const newPage = state.currentPage + delta;
    if (newPage >= 1 && newPage <= state.totalPages) {
        state.currentPage = newPage;
        renderPage(state.currentPage);
        updateNavButtons();
    }
}

function goToPage(pageNum) {
    if (pageNum >= 1 && pageNum <= state.totalPages) {
        state.currentPage = pageNum;
        renderPage(state.currentPage);
        updateNavButtons();
    }
}

function updateNavButtons() {
    elements.prevPage.disabled = state.currentPage <= 1;
    elements.nextPage.disabled = state.currentPage >= state.totalPages;
}

// ==================== ZOOM ====================
function zoom(delta) {
    state.scale = Math.max(0.5, Math.min(4, state.scale + delta));
    renderPage(state.currentPage);
}

function fitToWidth() {
    if (!state.pdfDoc) return;

    state.pdfDoc.getPage(state.currentPage).then(page => {
        const viewport = page.getViewport({ scale: 1 });
        const containerWidth = elements.pdfViewport.clientWidth - 64;
        state.scale = containerWidth / viewport.width;
        renderPage(state.currentPage);
    });
}

function fitToPage() {
    if (!state.pdfDoc) return;

    state.pdfDoc.getPage(state.currentPage).then(page => {
        const viewport = page.getViewport({ scale: 1 });
        const containerWidth = elements.pdfViewport.clientWidth - 64;
        const containerHeight = elements.pdfViewport.clientHeight - 64;
        const scaleX = containerWidth / viewport.width;
        const scaleY = containerHeight / viewport.height;
        state.scale = Math.min(scaleX, scaleY);
        renderPage(state.currentPage);
    });
}

// ==================== TOOLS ====================
function setTool(tool) {
    state.currentTool = tool;

    // Update UI
    elements.toolBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tool === tool);
    });

    // Configure Fabric canvas based on tool
    switch (tool) {
        case 'select':
            fabricCanvas.isDrawingMode = false;
            fabricCanvas.selection = true;
            fabricCanvas.defaultCursor = 'default';
            break;

        case 'pen':
            fabricCanvas.isDrawingMode = true;
            fabricCanvas.freeDrawingBrush.color = state.currentColor;
            fabricCanvas.freeDrawingBrush.width = state.strokeWidth;
            break;

        case 'highlight':
            fabricCanvas.isDrawingMode = true;
            fabricCanvas.freeDrawingBrush.color = state.highlightColor;
            fabricCanvas.freeDrawingBrush.width = state.strokeWidth * 4;
            break;

        case 'text':
            fabricCanvas.isDrawingMode = false;
            fabricCanvas.selection = false;
            fabricCanvas.defaultCursor = 'text';
            break;

        case 'rectangle':
            fabricCanvas.isDrawingMode = false;
            fabricCanvas.selection = false;
            fabricCanvas.defaultCursor = 'crosshair';
            break;

        case 'eraser':
            fabricCanvas.isDrawingMode = false;
            fabricCanvas.selection = true;
            fabricCanvas.defaultCursor = 'not-allowed';
            break;
    }
}

function setColor(color) {
    state.currentColor = color;
    fabricCanvas.freeDrawingBrush.color = color;

    elements.colorSwatches.forEach(swatch => {
        swatch.classList.toggle('active', swatch.dataset.color === color);
    });
}

function setHighlightColor(color) {
    state.highlightColor = color;

    elements.highlightSwatches.forEach(swatch => {
        swatch.classList.toggle('active', swatch.dataset.color === color);
    });

    if (state.currentTool === 'highlight') {
        fabricCanvas.freeDrawingBrush.color = color;
    }
}

function setStrokeWidth(width) {
    state.strokeWidth = width;
    fabricCanvas.freeDrawingBrush.width = width;

    elements.strokeBtns.forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.width) === width);
    });
}

// ==================== CANVAS INTERACTIONS ====================
function handleCanvasMouseDown(opt) {
    const pointer = fabricCanvas.getPointer(opt.e);

    if (state.currentTool === 'text') {
        addTextComment(pointer.x, pointer.y);
    } else if (state.currentTool === 'rectangle') {
        addRectangle(pointer.x, pointer.y);
    } else if (state.currentTool === 'eraser') {
        const target = opt.target;
        if (target) {
            fabricCanvas.remove(target);
        }
    }
}

function addTextComment(x, y) {
    const text = new fabric.IText('Add comment...', {
        left: x,
        top: y,
        fontFamily: 'Source Sans 3, sans-serif',
        fontSize: 14,
        fill: state.currentColor,
        backgroundColor: 'rgba(255, 251, 230, 0.95)',
        padding: 8,
        editable: true,
        commentPage: state.currentPage,
        isComment: true
    });

    fabricCanvas.add(text);
    fabricCanvas.setActiveObject(text);
    text.enterEditing();
    text.selectAll();

    setTool('select');
}

function addRectangle(x, y) {
    const rect = new fabric.Rect({
        left: x,
        top: y,
        width: 100,
        height: 60,
        fill: 'transparent',
        stroke: state.currentColor,
        strokeWidth: 2
    });

    fabricCanvas.add(rect);
    fabricCanvas.setActiveObject(rect);
    setTool('select');
}

// ==================== ACTIONS ====================
function deleteSelectedObject() {
    const activeObject = fabricCanvas.getActiveObject();
    if (activeObject) {
        fabricCanvas.remove(activeObject);
    }
}

function clearCurrentPage() {
    if (confirm('Clear all annotations on this page?')) {
        fabricCanvas.clear();
        state.annotations[state.currentPage] = null;
    }
}

// ==================== COMMENTS PANEL ====================
function toggleComments() {
    if (state.isMobile) {
        const isVisible = elements.commentsPanel.classList.contains('visible');
        elements.commentsPanel.classList.toggle('visible');
        elements.mobileOverlay.classList.toggle('visible', !isVisible);
    } else {
        elements.commentsPanel.classList.toggle('visible');
    }
    updateCommentsList();
}

function updateCommentsList() {
    // Collect all text comments across pages
    const comments = [];

    fabricCanvas.getObjects().forEach(obj => {
        if (obj.isComment && obj.text && obj.text !== 'Add comment...') {
            comments.push({
                page: state.currentPage,
                text: obj.text
            });
        }
    });

    // Render comments
    if (comments.length === 0) {
        elements.commentsList.innerHTML = '<div class="no-comments">No comments yet</div>';
    } else {
        elements.commentsList.innerHTML = comments.map(c => `
            <div class="comment-item">
                <div class="comment-page">Page ${c.page}</div>
                <div class="comment-text">${escapeHtml(c.text)}</div>
            </div>
        `).join('');
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==================== EXPORT ====================
function exportPDF() {
    if (!state.pdfDoc) {
        alert('No document loaded');
        return;
    }

    // Save current annotations
    saveCurrentPageAnnotations();

    // Create combined canvas
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = elements.pdfCanvas.width;
    exportCanvas.height = elements.pdfCanvas.height;
    const ctx = exportCanvas.getContext('2d');

    // Draw PDF
    ctx.drawImage(elements.pdfCanvas, 0, 0);

    // Draw annotations
    ctx.drawImage(fabricCanvas.lowerCanvasEl, 0, 0);

    // Download
    const link = document.createElement('a');
    link.download = `annotated-page-${state.currentPage}.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();
}

// ==================== KEYBOARD SHORTCUTS ====================
function handleKeyboard(e) {
    // Delete key
    if (e.key === 'Delete' || e.key === 'Backspace') {
        if (document.activeElement.tagName !== 'INPUT' &&
            document.activeElement.tagName !== 'TEXTAREA') {
            deleteSelectedObject();
        }
    }

    // Escape to select tool
    if (e.key === 'Escape') {
        setTool('select');
    }

    // Tool shortcuts
    if (e.key === 'v' || e.key === 'V') setTool('select');
    if (e.key === 'p' || e.key === 'P') setTool('pen');
    if (e.key === 'h' || e.key === 'H') setTool('highlight');
    if (e.key === 't' || e.key === 'T') setTool('text');
    if (e.key === 'r' || e.key === 'R') setTool('rectangle');
    if (e.key === 'e' || e.key === 'E') setTool('eraser');
}

// ==================== MOBILE FUNCTIONALITY ====================

// Toggle mobile sidebar
function toggleMobileSidebar() {
    state.sidebarOpen = !state.sidebarOpen;
    elements.sidebar.classList.toggle('visible', state.sidebarOpen);
    elements.mobileOverlay.classList.toggle('visible', state.sidebarOpen);
}

// Close all mobile panels
function closeMobilePanels() {
    state.sidebarOpen = false;
    elements.sidebar.classList.remove('visible');
    elements.commentsPanel.classList.remove('visible');
    elements.mobileOverlay.classList.remove('visible');
}

// Handle window resize
function handleResize() {
    const wasMobile = state.isMobile;
    state.isMobile = window.innerWidth <= 768;

    // If transitioning from mobile to desktop, close panels
    if (wasMobile && !state.isMobile) {
        closeMobilePanels();
    }
}

// Touch event handlers for mobile gestures
function handleTouchStart(e) {
    if (e.touches.length === 1) {
        // Single touch - track for swipe
        state.touchStartX = e.touches[0].clientX;
        state.touchStartY = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
        // Two fingers - track for pinch zoom
        e.preventDefault();
        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        state.lastTouchDistance = getTouchDistance(touch1, touch2);
    }
}

function handleTouchMove(e) {
    if (e.touches.length === 2 && state.pdfDoc) {
        // Pinch zoom
        e.preventDefault();
        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        const currentDistance = getTouchDistance(touch1, touch2);

        if (state.lastTouchDistance > 0) {
            const delta = currentDistance - state.lastTouchDistance;
            const zoomDelta = delta > 0 ? 0.05 : -0.05;

            // Apply zoom with threshold
            if (Math.abs(delta) > 5) {
                state.scale = Math.max(0.5, Math.min(4, state.scale + zoomDelta));
                renderPage(state.currentPage);
            }
        }

        state.lastTouchDistance = currentDistance;
    }
}

function handleTouchEnd(e) {
    if (e.changedTouches.length === 1 && state.pdfDoc) {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;

        const deltaX = touchEndX - state.touchStartX;
        const deltaY = touchEndY - state.touchStartY;

        // Detect horizontal swipe for page navigation
        if (Math.abs(deltaX) > 100 && Math.abs(deltaY) < 50) {
            if (deltaX > 0) {
                // Swipe right - previous page
                changePage(-1);
            } else {
                // Swipe left - next page
                changePage(1);
            }
        }
    }

    // Reset touch tracking
    state.lastTouchDistance = 0;
    state.touchStartX = 0;
    state.touchStartY = 0;
}

// Helper: Calculate distance between two touch points
function getTouchDistance(touch1, touch2) {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
}

// ==================== START ====================
init();
