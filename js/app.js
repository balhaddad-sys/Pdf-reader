// ============================================
// COMPLIANCE PDF READER - MAIN APPLICATION
// Professional Document Reader with Annotations
// ============================================
console.log('APP VERSION 2025-01-25-v2 - Mobile PDF fix');

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ==================== STATE ====================
const state = {
    pdfDoc: null,
    currentDocId: null,
    currentDocName: 'Untitled Document',
    currentPage: 1,
    totalPages: 0,
    scale: 1.5,
    fitMode: null,
    currentTool: 'select',
    currentColor: '#1A1917',
    highlightColor: 'rgba(255,230,102,0.45)',
    strokeWidth: 4,
    annotations: {},
    undoStack: [],
    redoStack: [],
    maxUndoSteps: 50,
    comments: [],
    thumbnailsVisible: false,
    searchVisible: false,
    searchResults: [],
    currentSearchIndex: -1,
    hasUnsavedChanges: false,
    isMobile: window.innerWidth <= 768,
    sidebarOpen: false,
    lastTouchDistance: 0,
    touchStartX: 0,
    touchStartY: 0,
    currentView: 'library'
};

// ==================== DOM ELEMENTS ====================
const elements = {
    libraryView: document.getElementById('library-view'),
    readerView: document.getElementById('reader-view'),
    librarySearch: document.getElementById('library-search'),
    documentGrid: document.getElementById('document-grid'),
    libraryEmpty: document.getElementById('library-empty'),
    openFileLibraryBtn: document.getElementById('open-file-library-btn'),
    tabBtns: document.querySelectorAll('.tab-btn'),
    fileInput: document.getElementById('file-input'),
    backToLibrary: document.getElementById('back-to-library'),
    documentTitle: document.getElementById('document-title'),
    saveIndicator: document.getElementById('save-indicator'),
    exportBtn: document.getElementById('export-btn'),
    exportMenu: document.getElementById('export-menu'),
    toggleCommentsBtn: document.getElementById('toggle-comments-btn'),
    closeCommentsBtn: document.getElementById('close-comments'),
    commentsPanel: document.getElementById('comments-panel'),
    commentsList: document.getElementById('comments-list'),
    toggleThumbnails: document.getElementById('toggle-thumbnails'),
    thumbnailPanel: document.getElementById('thumbnail-panel'),
    thumbnailList: document.getElementById('thumbnail-list'),
    toggleSearch: document.getElementById('toggle-search'),
    searchBar: document.getElementById('search-bar'),
    documentSearch: document.getElementById('document-search'),
    searchResultsCount: document.getElementById('search-results-count'),
    searchPrev: document.getElementById('search-prev'),
    searchNext: document.getElementById('search-next'),
    closeSearch: document.getElementById('close-search'),
    documentContainer: document.getElementById('document-container'),
    paperFrame: document.getElementById('paper-frame'),
    pdfCanvas: document.getElementById('pdf-canvas'),
    fabricCanvas: document.getElementById('fabric-canvas'),
    textLayer: document.getElementById('text-layer'),
    pdfViewport: document.getElementById('pdf-viewport'),
    prevPage: document.getElementById('prev-page'),
    nextPage: document.getElementById('next-page'),
    pageInput: document.getElementById('page-input'),
    totalPagesSpan: document.getElementById('total-pages'),
    zoomIn: document.getElementById('zoom-in'),
    zoomOut: document.getElementById('zoom-out'),
    zoomSlider: document.getElementById('zoom-slider'),
    zoomDisplay: document.getElementById('zoom-display'),
    fitWidth: document.getElementById('fit-width'),
    fitPage: document.getElementById('fit-page'),
    undoBtn: document.getElementById('undo-btn'),
    redoBtn: document.getElementById('redo-btn'),
    deleteSelected: document.getElementById('delete-selected'),
    clearPage: document.getElementById('clear-page'),
    toolBtns: document.querySelectorAll('.tool-btn'),
    colorSwatches: document.querySelectorAll('.color-swatch:not(.highlight-color)'),
    highlightSwatches: document.querySelectorAll('.color-swatch.highlight-color'),
    strokeBtns: document.querySelectorAll('.stroke-btn'),
    mobileSidebarToggle: document.getElementById('mobile-sidebar-toggle'),
    mobileOverlay: document.getElementById('mobile-overlay'),
    sidebar: document.getElementById('sidebar'),
    errorModal: document.getElementById('error-modal'),
    errorTitle: document.getElementById('error-title'),
    errorMessage: document.getElementById('error-message'),
    closeErrorModal: document.getElementById('close-error-modal'),
    errorOkBtn: document.getElementById('error-ok-btn'),
    deleteModal: document.getElementById('delete-modal'),
    deleteDocName: document.getElementById('delete-doc-name'),
    closeDeleteModal: document.getElementById('close-delete-modal'),
    cancelDeleteBtn: document.getElementById('cancel-delete-btn'),
    confirmDeleteBtn: document.getElementById('confirm-delete-btn'),
    toastContainer: document.getElementById('toast-container')
};

let fabricCanvas = null;

// ==================== INITIALIZATION ====================
async function init() {
    await StorageService.init();
    setupEventListeners();
    initFabricCanvas();
    loadLibrary();
    setupDragAndDrop();
}

function initFabricCanvas() {
    fabricCanvas = new fabric.Canvas('fabric-canvas', {
        isDrawingMode: false,
        selection: true,
        preserveObjectStacking: true
    });
    fabricCanvas.freeDrawingBrush.color = state.currentColor;
    fabricCanvas.freeDrawingBrush.width = state.strokeWidth;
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
    elements.openFileLibraryBtn?.addEventListener('click', () => elements.fileInput.click());
    elements.librarySearch?.addEventListener('input', debounce(filterLibrary, 300));
    elements.tabBtns?.forEach(btn => btn.addEventListener('click', () => filterByTab(btn.dataset.filter)));
    elements.fileInput?.addEventListener('change', handleFileSelect);
    elements.backToLibrary?.addEventListener('click', goToLibrary);
    elements.prevPage?.addEventListener('click', () => changePage(-1));
    elements.nextPage?.addEventListener('click', () => changePage(1));
    elements.pageInput?.addEventListener('change', (e) => goToPage(parseInt(e.target.value)));
    elements.zoomIn?.addEventListener('click', () => zoom(0.25));
    elements.zoomOut?.addEventListener('click', () => zoom(-0.25));
    elements.zoomSlider?.addEventListener('input', (e) => {
        state.scale = parseInt(e.target.value) / 100;
        state.fitMode = null;
        renderPage(state.currentPage);
    });
    elements.fitWidth?.addEventListener('click', fitToWidth);
    elements.fitPage?.addEventListener('click', fitToPage);
    elements.pdfViewport?.addEventListener('wheel', handleWheelZoom, { passive: false });
    elements.toolBtns.forEach(btn => btn.addEventListener('click', () => setTool(btn.dataset.tool)));
    elements.colorSwatches.forEach(swatch => swatch.addEventListener('click', () => setColor(swatch.dataset.color)));
    elements.highlightSwatches.forEach(swatch => swatch.addEventListener('click', () => setHighlightColor(swatch.dataset.color)));
    elements.strokeBtns.forEach(btn => btn.addEventListener('click', () => setStrokeWidth(parseInt(btn.dataset.width))));
    elements.undoBtn?.addEventListener('click', undo);
    elements.redoBtn?.addEventListener('click', redo);
    elements.deleteSelected?.addEventListener('click', deleteSelectedObject);
    elements.clearPage?.addEventListener('click', clearCurrentPage);
    elements.exportBtn?.addEventListener('click', toggleExportMenu);
    document.querySelectorAll('.dropdown-item[data-export]').forEach(item => {
        item.addEventListener('click', () => handleExport(item.dataset.export));
    });
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.export-dropdown')) elements.exportMenu?.classList.remove('visible');
    });
    elements.toggleCommentsBtn?.addEventListener('click', toggleComments);
    elements.closeCommentsBtn?.addEventListener('click', toggleComments);
    elements.toggleThumbnails?.addEventListener('click', toggleThumbnails);
    elements.toggleSearch?.addEventListener('click', toggleSearch);
    elements.closeSearch?.addEventListener('click', toggleSearch);
    elements.documentSearch?.addEventListener('input', debounce(searchDocument, 300));
    elements.searchPrev?.addEventListener('click', () => navigateSearchResults(-1));
    elements.searchNext?.addEventListener('click', () => navigateSearchResults(1));
    document.addEventListener('keydown', handleKeyboard);
    fabricCanvas.on('mouse:down', handleCanvasMouseDown);
    fabricCanvas.on('object:added', onObjectAdded);
    fabricCanvas.on('object:modified', onObjectModified);
    fabricCanvas.on('object:removed', onObjectRemoved);
    fabricCanvas.on('path:created', onPathCreated);
    elements.mobileSidebarToggle?.addEventListener('click', toggleMobileSidebar);
    elements.mobileOverlay?.addEventListener('click', closeMobilePanels);
    elements.pdfViewport?.addEventListener('touchstart', handleTouchStart, { passive: false });
    elements.pdfViewport?.addEventListener('touchmove', handleTouchMove, { passive: false });
    elements.pdfViewport?.addEventListener('touchend', handleTouchEnd, { passive: false });
    window.addEventListener('resize', handleResize);
    elements.closeErrorModal?.addEventListener('click', closeErrorModal);
    elements.errorOkBtn?.addEventListener('click', closeErrorModal);
    elements.closeDeleteModal?.addEventListener('click', closeDeleteModal);
    elements.cancelDeleteBtn?.addEventListener('click', closeDeleteModal);
    elements.confirmDeleteBtn?.addEventListener('click', confirmDeleteDocument);
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('visible'); });
    });
    elements.toolBtns.forEach(btn => {
        btn.addEventListener('click', () => { if (state.isMobile && state.sidebarOpen) closeMobilePanels(); });
    });
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden' && state.hasUnsavedChanges) saveCurrentState();
    });
    window.addEventListener('beforeunload', () => { if (state.hasUnsavedChanges) saveCurrentState(); });
}

// ==================== DRAG & DROP ====================
function setupDragAndDrop() {
    [elements.libraryView, elements.pdfViewport].forEach(target => {
        if (!target) return;
        target.addEventListener('dragover', (e) => { e.preventDefault(); e.stopPropagation(); target.classList.add('drag-over'); });
        target.addEventListener('dragleave', (e) => { e.preventDefault(); e.stopPropagation(); target.classList.remove('drag-over'); });
        target.addEventListener('drop', async (e) => {
            e.preventDefault(); e.stopPropagation(); target.classList.remove('drag-over');
            const files = e.dataTransfer.files;
            if (files.length > 0 && files[0].type === 'application/pdf') await loadPDFFile(files[0]);
        });
    });
}

// ==================== LIBRARY MANAGEMENT ====================
async function loadLibrary() {
    try {
        const docs = await StorageService.getAllDocuments();
        renderLibrary(docs);
    } catch (error) {
        console.error('Error loading library:', error);
        showToast('Error loading document library', 'error');
    }
}

function renderLibrary(docs) {
    if (!elements.documentGrid) return;
    if (docs.length === 0) {
        elements.documentGrid.innerHTML = '';
        elements.libraryEmpty.style.display = 'flex';
        return;
    }
    elements.libraryEmpty.style.display = 'none';
    elements.documentGrid.innerHTML = docs.map(doc => `
        <div class="document-card" data-doc-id="${doc.id}">
            <div class="document-thumbnail">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                </svg>
                ${doc.hasAnnotations ? '<span class="annotation-badge">Annotated</span>' : ''}
            </div>
            <div class="document-info">
                <h4 class="document-name" title="${escapeHtml(doc.filename)}">${escapeHtml(doc.filename)}</h4>
                <div class="document-meta"><span>${formatFileSize(doc.size)}</span><span>•</span><span>${doc.pageCount || '?'} pages</span></div>
                <div class="document-date">Last opened: ${formatDate(doc.lastOpened)}</div>
            </div>
            <div class="document-actions">
                <button class="btn btn-icon btn-sm" onclick="openDocument('${doc.id}')" title="Open">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                </button>
                <button class="btn btn-icon btn-sm btn-danger" onclick="promptDeleteDocument('${doc.id}', '${escapeHtml(doc.filename)}')" title="Delete">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                </button>
            </div>
        </div>
    `).join('');
    document.querySelectorAll('.document-card').forEach(card => {
        card.addEventListener('click', (e) => { if (!e.target.closest('.document-actions')) openDocument(card.dataset.docId); });
    });
}

function filterLibrary() {
    const searchTerm = elements.librarySearch?.value.toLowerCase() || '';
    document.querySelectorAll('.document-card').forEach(card => {
        const name = card.querySelector('.document-name')?.textContent.toLowerCase() || '';
        card.style.display = name.includes(searchTerm) ? '' : 'none';
    });
}

function filterByTab(filter) {
    elements.tabBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.filter === filter));
    StorageService.getAllDocuments().then(docs => {
        let filtered = docs;
        if (filter === 'recent') {
            const oneWeekAgo = new Date(); oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
            filtered = docs.filter(doc => new Date(doc.lastOpened) > oneWeekAgo);
        } else if (filter === 'annotated') {
            filtered = docs.filter(doc => doc.hasAnnotations);
        }
        renderLibrary(filtered);
    });
}

async function openDocument(docId) {
    try {
        const doc = await StorageService.getDocument(docId);
        if (!doc) { showError('Document not found', 'The requested document could not be found.'); return; }
        await StorageService.updateDocumentMeta(docId, { lastOpened: new Date().toISOString() });
        const arrayBuffer = await doc.blob.arrayBuffer();
        await loadPDFFromBuffer(arrayBuffer, doc.filename, docId);
        const viewerState = await StorageService.getViewerState(docId);
        if (viewerState) {
            state.currentPage = viewerState.currentPage || 1;
            state.scale = viewerState.scale || 1.5;
            state.fitMode = viewerState.fitMode || null;
        }
        showReaderView();
        await renderPage(state.currentPage);
    } catch (error) {
        console.error('Error opening document:', error);
        showError('Error Opening Document', 'There was a problem opening this document.');
    }
}

let pendingDeleteDocId = null;
function promptDeleteDocument(docId, filename) {
    pendingDeleteDocId = docId;
    elements.deleteDocName.textContent = filename;
    elements.deleteModal.classList.add('visible');
}

async function confirmDeleteDocument() {
    if (!pendingDeleteDocId) return;
    try {
        await StorageService.deleteDocument(pendingDeleteDocId);
        showToast('Document deleted', 'success');
        loadLibrary();
    } catch (error) { showToast('Error deleting document', 'error'); }
    closeDeleteModal();
    pendingDeleteDocId = null;
}

function closeDeleteModal() { elements.deleteModal.classList.remove('visible'); pendingDeleteDocId = null; }

// ==================== VIEW SWITCHING ====================
function showLibraryView() {
    state.currentView = 'library';
    elements.libraryView.style.display = '';
    elements.readerView.style.display = 'none';
    elements.mobileSidebarToggle.style.display = 'none';
    loadLibrary();
}

function showReaderView() {
    state.currentView = 'reader';
    elements.libraryView.style.display = 'none';
    elements.readerView.style.display = '';
    elements.mobileSidebarToggle.style.display = state.isMobile ? 'flex' : 'none';
}

function goToLibrary() {
    if (state.currentDocId) saveCurrentState();
    state.pdfDoc = null; state.currentDocId = null; state.currentPage = 1; state.totalPages = 0;
    state.annotations = {}; state.undoStack = []; state.redoStack = [];
    showLibraryView();
}

// ==================== PDF LOADING ====================
async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const name = (file.name || "").toLowerCase();
    const isPdfByName = name.endsWith(".pdf");

    // Mobile browsers sometimes report PDFs as octet-stream or empty string
    const pdfMimes = new Set([
        "application/pdf",
        "application/x-pdf",
        "application/acrobat",
        "applications/vnd.pdf",
        "text/pdf",
        "application/octet-stream",
        ""
    ]);
    const isPdfByType = pdfMimes.has((file.type || "").toLowerCase());

    if (!(isPdfByName || isPdfByType)) {
        showError("Invalid File", "Please select a valid PDF file.");
        e.target.value = "";
        return;
    }

    if (file.size > 100 * 1024 * 1024) {
        showError("File Too Large", "Please select a PDF smaller than 100MB.");
        e.target.value = "";
        return;
    }

    await loadPDFFile(file);
    e.target.value = '';
}

async function loadPDFFile(file) {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const { doc, isNew } = await StorageService.saveDocument(file, arrayBuffer);
        showToast(isNew ? 'Document added to library' : 'Document already in library', isNew ? 'success' : 'info');
        await loadPDFFromBuffer(arrayBuffer, file.name, doc.id);
        showReaderView();
        await renderPage(state.currentPage);
    } catch (error) {
        console.error('Error loading PDF:', error);
        if (error.name === 'QuotaExceededError') showError('Storage Full', 'Please delete some documents.');
        else showError('Error Loading PDF', 'Please try another file.');
    }
}

async function loadPDFFromBuffer(arrayBuffer, filename, docId) {
    state.pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    state.totalPages = state.pdfDoc.numPages;
    state.currentPage = 1;
    state.currentDocId = docId;
    state.currentDocName = filename;
    await StorageService.updateDocumentMeta(docId, { pageCount: state.totalPages });
    for (let i = 1; i <= state.totalPages; i++) state.annotations[i] = null;
    const existingAnnotations = await StorageService.getAllAnnotationsForDoc(docId);
    existingAnnotations.forEach(annot => state.annotations[annot.pageNum] = annot.data);
    const history = await StorageService.getUndoHistory(docId);
    if (history) { state.undoStack = history.undoStack || []; state.redoStack = history.redoStack || []; }
    elements.totalPagesSpan.textContent = state.totalPages;
    elements.pageInput.max = state.totalPages;
    elements.documentTitle.querySelector('.title-text').textContent = filename;
    elements.documentContainer.style.display = 'block';
    updateNavButtons();
    updateUndoRedoButtons();
    generateThumbnails();
}

// ==================== PAGE RENDERING ====================
async function renderPage(pageNum) {
    if (!state.pdfDoc) return;
    saveCurrentPageAnnotations();
    const page = await state.pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: state.scale });
    const pdfCanvas = elements.pdfCanvas;
    const pdfCtx = pdfCanvas.getContext('2d');
    pdfCanvas.width = viewport.width;
    pdfCanvas.height = viewport.height;
    await page.render({ canvasContext: pdfCtx, viewport: viewport }).promise;
    await renderTextLayer(page, viewport);
    fabricCanvas.setWidth(viewport.width);
    fabricCanvas.setHeight(viewport.height);
    await loadPageAnnotations(pageNum);
    elements.pageInput.value = pageNum;
    const zoomPercent = Math.round(state.scale * 100);
    elements.zoomDisplay.textContent = zoomPercent + '%';
    if (elements.zoomSlider) elements.zoomSlider.value = zoomPercent;
    updateThumbnailHighlight();
    debouncedSaveViewerState();
}

async function renderTextLayer(page, viewport) {
    const textContent = await page.getTextContent();
    const textLayer = elements.textLayer;
    textLayer.innerHTML = '';
    textLayer.style.width = viewport.width + 'px';
    textLayer.style.height = viewport.height + 'px';
    pdfjsLib.renderTextLayer({ textContent, container: textLayer, viewport, textDivs: [] });
}

// ==================== ANNOTATIONS ====================
function saveCurrentPageAnnotations() {
    if (fabricCanvas && state.currentPage && state.currentDocId) {
        const json = fabricCanvas.toJSON(['isComment', 'commentPage', 'anchorRect']);
        state.annotations[state.currentPage] = json;
        debouncedSaveAnnotations();
    }
}

async function loadPageAnnotations(pageNum) {
    fabricCanvas.clear();
    if (state.annotations[pageNum]) {
        const denormalized = StorageService.denormalizeAnnotations(state.annotations[pageNum], state.scale);
        fabricCanvas.loadFromJSON(denormalized, () => { fabricCanvas.renderAll(); updateCommentsList(); });
    }
}

const debouncedSaveAnnotations = debounce(async () => {
    if (!state.currentDocId) return;
    try {
        await StorageService.saveAnnotations(state.currentDocId, state.currentPage, state.annotations[state.currentPage], state.scale);
        state.hasUnsavedChanges = false;
        showSaveIndicator();
    } catch (error) { console.error('Error saving annotations:', error); }
}, 500);

const debouncedSaveViewerState = debounce(async () => {
    if (!state.currentDocId) return;
    try {
        await StorageService.saveViewerState(state.currentDocId, {
            currentPage: state.currentPage, scale: state.scale, fitMode: state.fitMode,
            scrollPosition: { x: elements.pdfViewport?.scrollLeft || 0, y: elements.pdfViewport?.scrollTop || 0 }
        });
    } catch (error) { console.error('Error saving viewer state:', error); }
}, 1000);

function saveCurrentState() { saveCurrentPageAnnotations(); }

function showSaveIndicator() {
    const indicator = elements.saveIndicator;
    if (indicator) { indicator.classList.add('visible'); setTimeout(() => indicator.classList.remove('visible'), 2000); }
}

// ==================== UNDO/REDO ====================
function pushToUndoStack(action) {
    state.undoStack.push(action);
    if (state.undoStack.length > state.maxUndoSteps) state.undoStack.shift();
    state.redoStack = [];
    updateUndoRedoButtons();
    StorageService.saveUndoHistory(state.currentDocId, state.undoStack, state.redoStack);
}

function undo() {
    if (state.undoStack.length === 0) return;
    const action = state.undoStack.pop();
    state.redoStack.push(action);
    applyUndoAction(action);
    updateUndoRedoButtons();
    StorageService.saveUndoHistory(state.currentDocId, state.undoStack, state.redoStack);
}

function redo() {
    if (state.redoStack.length === 0) return;
    const action = state.redoStack.pop();
    state.undoStack.push(action);
    applyRedoAction(action);
    updateUndoRedoButtons();
    StorageService.saveUndoHistory(state.currentDocId, state.undoStack, state.redoStack);
}

function applyUndoAction(action) {
    if (action.type === 'add') {
        const obj = fabricCanvas.getObjects().find(o => o.id === action.objectId);
        if (obj) fabricCanvas.remove(obj);
    } else if (action.type === 'remove') {
        fabric.util.enlivenObjects([action.objectData], (objects) => {
            objects.forEach(obj => { obj.id = action.objectId; fabricCanvas.add(obj); });
            fabricCanvas.renderAll();
        });
    }
    state.hasUnsavedChanges = true;
    debouncedSaveAnnotations();
}

function applyRedoAction(action) {
    if (action.type === 'add') {
        fabric.util.enlivenObjects([action.objectData], (objects) => {
            objects.forEach(obj => { obj.id = action.objectId; fabricCanvas.add(obj); });
            fabricCanvas.renderAll();
        });
    } else if (action.type === 'remove') {
        const obj = fabricCanvas.getObjects().find(o => o.id === action.objectId);
        if (obj) fabricCanvas.remove(obj);
    }
    state.hasUnsavedChanges = true;
    debouncedSaveAnnotations();
}

function updateUndoRedoButtons() {
    if (elements.undoBtn) elements.undoBtn.disabled = state.undoStack.length === 0;
    if (elements.redoBtn) elements.redoBtn.disabled = state.redoStack.length === 0;
}

// ==================== FABRIC EVENT HANDLERS ====================
let isInternalChange = false;
function onObjectAdded(e) {
    if (isInternalChange) return;
    const obj = e.target;
    if (!obj.id) obj.id = generateId();
    pushToUndoStack({ type: 'add', objectId: obj.id, objectData: obj.toJSON(['id', 'isComment', 'commentPage', 'anchorRect']), page: state.currentPage });
    state.hasUnsavedChanges = true;
    updateCommentsList();
}
function onObjectModified() { state.hasUnsavedChanges = true; debouncedSaveAnnotations(); }
function onObjectRemoved() { state.hasUnsavedChanges = true; updateCommentsList(); }
function onPathCreated(e) { if (!e.path.id) e.path.id = generateId(); }

// ==================== NAVIGATION ====================
function changePage(delta) {
    const newPage = state.currentPage + delta;
    if (newPage >= 1 && newPage <= state.totalPages) { state.currentPage = newPage; renderPage(state.currentPage); updateNavButtons(); }
}
function goToPage(pageNum) {
    if (pageNum >= 1 && pageNum <= state.totalPages) { state.currentPage = pageNum; renderPage(state.currentPage); updateNavButtons(); }
}
function updateNavButtons() {
    elements.prevPage.disabled = state.currentPage <= 1;
    elements.nextPage.disabled = state.currentPage >= state.totalPages;
}

// ==================== ZOOM ====================
function zoom(delta) { state.scale = Math.max(0.5, Math.min(4, state.scale + delta)); state.fitMode = null; renderPage(state.currentPage); }
function handleWheelZoom(e) {
    if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        state.scale = Math.max(0.5, Math.min(4, state.scale + (e.deltaY > 0 ? -0.1 : 0.1)));
        state.fitMode = null;
        renderPage(state.currentPage);
    }
}
function fitToWidth() {
    if (!state.pdfDoc) return;
    state.pdfDoc.getPage(state.currentPage).then(page => {
        const viewport = page.getViewport({ scale: 1 });
        state.scale = (elements.pdfViewport.clientWidth - 64) / viewport.width;
        state.fitMode = 'width';
        renderPage(state.currentPage);
    });
}
function fitToPage() {
    if (!state.pdfDoc) return;
    state.pdfDoc.getPage(state.currentPage).then(page => {
        const viewport = page.getViewport({ scale: 1 });
        const scaleX = (elements.pdfViewport.clientWidth - 64) / viewport.width;
        const scaleY = (elements.pdfViewport.clientHeight - 64) / viewport.height;
        state.scale = Math.min(scaleX, scaleY);
        state.fitMode = 'page';
        renderPage(state.currentPage);
    });
}

// ==================== TOOLS ====================
function setTool(tool) {
    state.currentTool = tool;
    elements.toolBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.tool === tool));
    switch (tool) {
        case 'select': fabricCanvas.isDrawingMode = false; fabricCanvas.selection = true; fabricCanvas.defaultCursor = 'default'; break;
        case 'pen': fabricCanvas.isDrawingMode = true; fabricCanvas.freeDrawingBrush.color = state.currentColor; fabricCanvas.freeDrawingBrush.width = state.strokeWidth; break;
        case 'highlight': fabricCanvas.isDrawingMode = true; fabricCanvas.freeDrawingBrush.color = state.highlightColor; fabricCanvas.freeDrawingBrush.width = state.strokeWidth * 4; break;
        case 'text': fabricCanvas.isDrawingMode = false; fabricCanvas.selection = false; fabricCanvas.defaultCursor = 'text'; break;
        case 'rectangle': fabricCanvas.isDrawingMode = false; fabricCanvas.selection = false; fabricCanvas.defaultCursor = 'crosshair'; break;
        case 'eraser': fabricCanvas.isDrawingMode = false; fabricCanvas.selection = true; fabricCanvas.defaultCursor = 'not-allowed'; break;
    }
}
function setColor(color) {
    state.currentColor = color;
    fabricCanvas.freeDrawingBrush.color = color;
    elements.colorSwatches.forEach(swatch => swatch.classList.toggle('active', swatch.dataset.color === color));
}
function setHighlightColor(color) {
    state.highlightColor = color;
    elements.highlightSwatches.forEach(swatch => swatch.classList.toggle('active', swatch.dataset.color === color));
    if (state.currentTool === 'highlight') fabricCanvas.freeDrawingBrush.color = color;
}
function setStrokeWidth(width) {
    state.strokeWidth = width;
    fabricCanvas.freeDrawingBrush.width = width;
    elements.strokeBtns.forEach(btn => btn.classList.toggle('active', parseInt(btn.dataset.width) === width));
}

// ==================== CANVAS INTERACTIONS ====================
function handleCanvasMouseDown(opt) {
    const pointer = fabricCanvas.getPointer(opt.e);
    if (state.currentTool === 'text') addTextComment(pointer.x, pointer.y);
    else if (state.currentTool === 'rectangle') addRectangle(pointer.x, pointer.y);
    else if (state.currentTool === 'eraser' && opt.target) {
        pushToUndoStack({ type: 'remove', objectId: opt.target.id || generateId(), objectData: opt.target.toJSON(['id', 'isComment', 'commentPage', 'anchorRect']), page: state.currentPage });
        fabricCanvas.remove(opt.target);
    }
}
function addTextComment(x, y) {
    const text = new fabric.IText('Add comment...', {
        left: x, top: y, fontFamily: 'Source Sans 3, sans-serif', fontSize: 14 * state.scale,
        fill: state.currentColor, backgroundColor: 'rgba(255, 251, 230, 0.95)', padding: 8,
        editable: true, commentPage: state.currentPage, isComment: true, anchorRect: { x, y, width: 100, height: 20 }, id: generateId()
    });
    fabricCanvas.add(text);
    fabricCanvas.setActiveObject(text);
    text.enterEditing();
    text.selectAll();
    setTool('select');
}
function addRectangle(x, y) {
    const rect = new fabric.Rect({ left: x, top: y, width: 100, height: 60, fill: 'transparent', stroke: state.currentColor, strokeWidth: 2, id: generateId() });
    fabricCanvas.add(rect);
    fabricCanvas.setActiveObject(rect);
    setTool('select');
}

// ==================== ACTIONS ====================
function deleteSelectedObject() {
    const activeObject = fabricCanvas.getActiveObject();
    if (activeObject) {
        pushToUndoStack({ type: 'remove', objectId: activeObject.id || generateId(), objectData: activeObject.toJSON(['id', 'isComment', 'commentPage', 'anchorRect']), page: state.currentPage });
        fabricCanvas.remove(activeObject);
    }
}
function clearCurrentPage() {
    if (confirm('Clear all annotations on this page?')) {
        fabricCanvas.getObjects().forEach(obj => {
            pushToUndoStack({ type: 'remove', objectId: obj.id || generateId(), objectData: obj.toJSON(['id', 'isComment', 'commentPage', 'anchorRect']), page: state.currentPage });
        });
        fabricCanvas.clear();
        state.annotations[state.currentPage] = null;
        debouncedSaveAnnotations();
    }
}

// ==================== THUMBNAILS ====================
async function generateThumbnails() {
    if (!state.pdfDoc || !elements.thumbnailList) return;
    elements.thumbnailList.innerHTML = '';
    for (let i = 1; i <= state.totalPages; i++) {
        const thumbContainer = document.createElement('div');
        thumbContainer.className = 'thumbnail-item' + (i === state.currentPage ? ' active' : '');
        thumbContainer.dataset.page = i;
        thumbContainer.innerHTML = `<div class="thumbnail-canvas-wrapper"><canvas class="thumbnail-canvas"></canvas></div><span class="thumbnail-number">${i}</span>`;
        thumbContainer.addEventListener('click', () => { state.currentPage = i; renderPage(i); updateNavButtons(); });
        elements.thumbnailList.appendChild(thumbContainer);
        renderThumbnail(i, thumbContainer.querySelector('.thumbnail-canvas'));
    }
}
async function renderThumbnail(pageNum, canvas) {
    try {
        const page = await state.pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 0.2 });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    } catch (error) { console.error('Error rendering thumbnail:', error); }
}
function updateThumbnailHighlight() {
    document.querySelectorAll('.thumbnail-item').forEach(item => item.classList.toggle('active', parseInt(item.dataset.page) === state.currentPage));
    const activeThumb = document.querySelector('.thumbnail-item.active');
    if (activeThumb) activeThumb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function toggleThumbnails() {
    state.thumbnailsVisible = !state.thumbnailsVisible;
    elements.thumbnailPanel?.classList.toggle('visible', state.thumbnailsVisible);
    elements.toggleThumbnails?.classList.toggle('active', state.thumbnailsVisible);
}

// ==================== SEARCH ====================
function toggleSearch() {
    state.searchVisible = !state.searchVisible;
    elements.searchBar?.classList.toggle('visible', state.searchVisible);
    elements.toggleSearch?.classList.toggle('active', state.searchVisible);
    if (state.searchVisible) elements.documentSearch?.focus();
    else clearSearchHighlights();
}
async function searchDocument() {
    const query = elements.documentSearch?.value.trim().toLowerCase();
    if (!query || !state.pdfDoc) { clearSearchHighlights(); return; }
    state.searchResults = [];
    for (let i = 1; i <= state.totalPages; i++) {
        const page = await state.pdfDoc.getPage(i);
        const textContent = await page.getTextContent();
        const text = textContent.items.map(item => item.str).join(' ').toLowerCase();
        let index = 0;
        while ((index = text.indexOf(query, index)) !== -1) { state.searchResults.push({ page: i, index }); index += query.length; }
    }
    updateSearchResultsUI();
    if (state.searchResults.length > 0) { state.currentSearchIndex = 0; goToSearchResult(0); }
}
function updateSearchResultsUI() {
    const count = state.searchResults.length;
    elements.searchResultsCount.textContent = count > 0 ? `${state.currentSearchIndex + 1} of ${count}` : 'No results';
    elements.searchPrev.disabled = count === 0;
    elements.searchNext.disabled = count === 0;
}
function navigateSearchResults(direction) {
    if (state.searchResults.length === 0) return;
    state.currentSearchIndex += direction;
    if (state.currentSearchIndex < 0) state.currentSearchIndex = state.searchResults.length - 1;
    else if (state.currentSearchIndex >= state.searchResults.length) state.currentSearchIndex = 0;
    goToSearchResult(state.currentSearchIndex);
}
function goToSearchResult(index) {
    const result = state.searchResults[index];
    if (!result) return;
    if (result.page !== state.currentPage) { state.currentPage = result.page; renderPage(result.page); updateNavButtons(); }
    updateSearchResultsUI();
}
function clearSearchHighlights() {
    state.searchResults = [];
    state.currentSearchIndex = -1;
    elements.searchResultsCount.textContent = '';
    elements.searchPrev.disabled = true;
    elements.searchNext.disabled = true;
}

// ==================== COMMENTS PANEL ====================
function toggleComments() {
    if (state.isMobile) {
        const isVisible = elements.commentsPanel.classList.contains('visible');
        elements.commentsPanel.classList.toggle('visible');
        elements.mobileOverlay.classList.toggle('visible', !isVisible);
    } else { elements.commentsPanel.classList.toggle('visible'); }
    updateCommentsList();
}
function updateCommentsList() {
    const comments = [];
    fabricCanvas.getObjects().forEach(obj => {
        if (obj.isComment && obj.text && obj.text !== 'Add comment...') comments.push({ page: state.currentPage, text: obj.text, anchor: obj.anchorRect });
    });
    Object.keys(state.annotations).forEach(pageNum => {
        if (parseInt(pageNum) === state.currentPage) return;
        const pageAnnotations = state.annotations[pageNum];
        if (pageAnnotations?.objects) {
            pageAnnotations.objects.forEach(obj => {
                if (obj.isComment && obj.text && obj.text !== 'Add comment...') comments.push({ page: parseInt(pageNum), text: obj.text, anchor: obj.anchorRect });
            });
        }
    });
    comments.sort((a, b) => a.page - b.page);
    if (comments.length === 0) { elements.commentsList.innerHTML = '<div class="no-comments">No comments yet</div>'; }
    else {
        elements.commentsList.innerHTML = comments.map((c, idx) => `<div class="comment-item" data-page="${c.page}" data-index="${idx}"><div class="comment-page">Page ${c.page}</div><div class="comment-text">${escapeHtml(c.text)}</div></div>`).join('');
        document.querySelectorAll('.comment-item').forEach(item => {
            item.addEventListener('click', () => { const page = parseInt(item.dataset.page); if (page !== state.currentPage) { state.currentPage = page; renderPage(page); updateNavButtons(); } });
        });
    }
}

// ==================== EXPORT ====================
function toggleExportMenu() { elements.exportMenu?.classList.toggle('visible'); }
function handleExport(type) {
    elements.exportMenu?.classList.remove('visible');
    if (!state.pdfDoc) { showToast('No document loaded', 'error'); return; }
    if (type === 'pdf') exportAnnotatedPDF();
    else if (type === 'annotations') exportAnnotationsJSON();
    else if (type === 'comments') exportCommentsCSV();
}
async function exportAnnotatedPDF() {
    showToast('Preparing export...', 'info');
    saveCurrentPageAnnotations();
    const { jsPDF } = window.jspdf;
    try {
        const firstPage = await state.pdfDoc.getPage(1);
        const viewport = firstPage.getViewport({ scale: 2 });
        const pdf = new jsPDF({ orientation: viewport.width > viewport.height ? 'landscape' : 'portrait', unit: 'px', format: [viewport.width, viewport.height] });
        for (let i = 1; i <= state.totalPages; i++) {
            if (i > 1) { const p = await state.pdfDoc.getPage(i); const v = p.getViewport({ scale: 2 }); pdf.addPage([v.width, v.height]); }
            const page = await state.pdfDoc.getPage(i);
            const pageViewport = page.getViewport({ scale: 2 });
            const canvas = document.createElement('canvas');
            canvas.width = pageViewport.width; canvas.height = pageViewport.height;
            const ctx = canvas.getContext('2d');
            await page.render({ canvasContext: ctx, viewport: pageViewport }).promise;
            if (state.annotations[i]) {
                const tempCanvas = new fabric.StaticCanvas(null, { width: pageViewport.width, height: pageViewport.height });
                const denormalized = StorageService.denormalizeAnnotations(state.annotations[i], 2);
                await new Promise(resolve => { tempCanvas.loadFromJSON(denormalized, () => { tempCanvas.renderAll(); ctx.drawImage(tempCanvas.lowerCanvasEl, 0, 0); resolve(); }); });
            }
            pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, pageViewport.width, pageViewport.height);
        }
        pdf.save(state.currentDocName.replace('.pdf', '') + '_annotated.pdf');
        showToast('PDF exported successfully', 'success');
    } catch (error) { console.error('Error exporting PDF:', error); showToast('Error exporting PDF', 'error'); }
}
async function exportAnnotationsJSON() {
    saveCurrentPageAnnotations();
    const exportData = { documentId: state.currentDocId, documentName: state.currentDocName, exportDate: new Date().toISOString(), totalPages: state.totalPages, annotations: {} };
    Object.keys(state.annotations).forEach(pageNum => { if (state.annotations[pageNum]) exportData.annotations[pageNum] = state.annotations[pageNum]; });
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.download = state.currentDocName.replace('.pdf', '') + '_annotations.json';
    link.href = URL.createObjectURL(blob);
    link.click();
    URL.revokeObjectURL(link.href);
    showToast('Annotations exported', 'success');
}
function exportCommentsCSV() {
    const comments = [];
    Object.keys(state.annotations).forEach(pageNum => {
        const pageAnnotations = state.annotations[pageNum];
        if (pageAnnotations?.objects) pageAnnotations.objects.forEach(obj => { if (obj.isComment && obj.text && obj.text !== 'Add comment...') comments.push({ page: pageNum, text: obj.text.replace(/"/g, '""') }); });
    });
    if (comments.length === 0) { showToast('No comments to export', 'info'); return; }
    const csv = 'Page,Comment\n' + comments.map(c => `${c.page},"${c.text}"`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.download = state.currentDocName.replace('.pdf', '') + '_comments.csv';
    link.href = URL.createObjectURL(blob);
    link.click();
    URL.revokeObjectURL(link.href);
    showToast('Comments exported', 'success');
}

// ==================== KEYBOARD SHORTCUTS ====================
function handleKeyboard(e) {
    if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA' || document.activeElement.isContentEditable) return;
    if (e.ctrlKey || e.metaKey) {
        if (e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
        if (e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
        if (e.key.toLowerCase() === 'f') { e.preventDefault(); toggleSearch(); return; }
    }
    if (e.key === 'Delete' || e.key === 'Backspace') { deleteSelectedObject(); return; }
    if (e.key === 'Escape') { state.searchVisible ? toggleSearch() : setTool('select'); return; }
    if (state.currentView === 'reader') {
        switch (e.key.toLowerCase()) {
            case 'v': setTool('select'); break; case 'p': setTool('pen'); break; case 'h': setTool('highlight'); break;
            case 't': setTool('text'); break; case 'r': setTool('rectangle'); break; case 'e': setTool('eraser'); break;
            case 'arrowleft': changePage(-1); break; case 'arrowright': changePage(1); break;
        }
    }
}

// ==================== MOBILE FUNCTIONALITY ====================
function toggleMobileSidebar() {
    state.sidebarOpen = !state.sidebarOpen;
    elements.sidebar?.classList.toggle('visible', state.sidebarOpen);
    elements.mobileOverlay?.classList.toggle('visible', state.sidebarOpen);
}
function closeMobilePanels() {
    state.sidebarOpen = false;
    elements.sidebar?.classList.remove('visible');
    elements.commentsPanel?.classList.remove('visible');
    elements.thumbnailPanel?.classList.remove('visible');
    elements.mobileOverlay?.classList.remove('visible');
}
function handleResize() {
    const wasMobile = state.isMobile;
    state.isMobile = window.innerWidth <= 768;
    if (wasMobile && !state.isMobile) closeMobilePanels();
    if (elements.mobileSidebarToggle) elements.mobileSidebarToggle.style.display = (state.isMobile && state.currentView === 'reader') ? 'flex' : 'none';
    if (state.pdfDoc && state.fitMode) { state.fitMode === 'width' ? fitToWidth() : fitToPage(); }
}
function handleTouchStart(e) {
    if (e.touches.length === 1) { state.touchStartX = e.touches[0].clientX; state.touchStartY = e.touches[0].clientY; }
    else if (e.touches.length === 2) { e.preventDefault(); state.lastTouchDistance = getTouchDistance(e.touches[0], e.touches[1]); }
}
function handleTouchMove(e) {
    if (e.touches.length === 2 && state.pdfDoc) {
        e.preventDefault();
        const currentDistance = getTouchDistance(e.touches[0], e.touches[1]);
        if (state.lastTouchDistance > 0) {
            const delta = currentDistance - state.lastTouchDistance;
            if (Math.abs(delta) > 5) { state.scale = Math.max(0.5, Math.min(4, state.scale + (delta > 0 ? 0.05 : -0.05))); state.fitMode = null; renderPage(state.currentPage); }
        }
        state.lastTouchDistance = currentDistance;
    }
}
function handleTouchEnd(e) {
    if (e.changedTouches.length === 1 && state.pdfDoc) {
        const deltaX = e.changedTouches[0].clientX - state.touchStartX;
        const deltaY = e.changedTouches[0].clientY - state.touchStartY;
        if (Math.abs(deltaX) > 100 && Math.abs(deltaY) < 50) changePage(deltaX > 0 ? -1 : 1);
    }
    state.lastTouchDistance = 0; state.touchStartX = 0; state.touchStartY = 0;
}
function getTouchDistance(t1, t2) { return Math.sqrt(Math.pow(t1.clientX - t2.clientX, 2) + Math.pow(t1.clientY - t2.clientY, 2)); }

// ==================== MODAL & TOAST ====================
function showError(title, message) { elements.errorTitle.textContent = title; elements.errorMessage.textContent = message; elements.errorModal.classList.add('visible'); }
function closeErrorModal() { elements.errorModal.classList.remove('visible'); }
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span class="toast-message">${escapeHtml(message)}</span><button class="toast-close">&times;</button>`;
    toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());
    elements.toastContainer.appendChild(toast);
    setTimeout(() => { toast.classList.add('toast-fade-out'); setTimeout(() => toast.remove(), 300); }, 4000);
}

// ==================== UTILITY FUNCTIONS ====================
function escapeHtml(text) { const div = document.createElement('div'); div.textContent = text; return div.innerHTML; }
function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}
function formatDate(dateString) {
    const date = new Date(dateString);
    const diff = Date.now() - date;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' min ago';
    if (diff < 86400000) return Math.floor(diff / 3600000) + ' hours ago';
    if (diff < 604800000) return Math.floor(diff / 86400000) + ' days ago';
    return date.toLocaleDateString();
}
function generateId() { return 'obj_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9); }
function debounce(func, wait) {
    let timeout;
    const debounced = function(...args) { clearTimeout(timeout); timeout = setTimeout(() => func.apply(this, args), wait); };
    debounced.flush = () => { clearTimeout(timeout); func(); };
    return debounced;
}

// ==================== GLOBAL FUNCTIONS ====================
window.openDocument = openDocument;
window.promptDeleteDocument = promptDeleteDocument;

// ==================== START ====================
init();
