// ============================================
// STORAGE SERVICE - IndexedDB Persistence Layer
// ============================================

const StorageService = (function() {
    const DB_NAME = 'ComplianceDocumentReader';
    const DB_VERSION = 1;
    let db = null;

    // ==================== DATABASE SETUP ====================
    
    async function initDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                db = request.result;
                resolve(db);
            };

            request.onupgradeneeded = (event) => {
                const database = event.target.result;

                // Documents store - stores PDF metadata and blob
                if (!database.objectStoreNames.contains('documents')) {
                    const docStore = database.createObjectStore('documents', { keyPath: 'id' });
                    docStore.createIndex('filename', 'filename', { unique: false });
                    docStore.createIndex('lastOpened', 'lastOpened', { unique: false });
                    docStore.createIndex('createdAt', 'createdAt', { unique: false });
                }

                // Annotations store - stores per-page annotations
                if (!database.objectStoreNames.contains('annotations')) {
                    const annotStore = database.createObjectStore('annotations', { keyPath: 'id' });
                    annotStore.createIndex('docId', 'docId', { unique: false });
                    annotStore.createIndex('pageNum', 'pageNum', { unique: false });
                }

                // ViewerState store - stores last position, zoom, etc.
                if (!database.objectStoreNames.contains('viewerState')) {
                    database.createObjectStore('viewerState', { keyPath: 'docId' });
                }

                // UndoHistory store - stores undo/redo stacks
                if (!database.objectStoreNames.contains('undoHistory')) {
                    database.createObjectStore('undoHistory', { keyPath: 'docId' });
                }
            };
        });
    }

    // ==================== DOCUMENT HASHING ====================
    
    async function computeHash(arrayBuffer) {
        const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // ==================== DOCUMENT OPERATIONS ====================
    
    async function saveDocument(file, arrayBuffer) {
        const hash = await computeHash(arrayBuffer);
        const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
        
        const doc = {
            id: hash,
            filename: file.name,
            size: file.size,
            blob: blob,
            pageCount: 0, // Will be updated after PDF loads
            createdAt: new Date().toISOString(),
            lastOpened: new Date().toISOString(),
            hasAnnotations: false
        };

        return new Promise((resolve, reject) => {
            const tx = db.transaction(['documents'], 'readwrite');
            const store = tx.objectStore('documents');
            
            // Check if document already exists
            const getRequest = store.get(hash);
            
            getRequest.onsuccess = () => {
                if (getRequest.result) {
                    // Document exists, update lastOpened
                    const existingDoc = getRequest.result;
                    existingDoc.lastOpened = new Date().toISOString();
                    store.put(existingDoc);
                    resolve({ doc: existingDoc, isNew: false });
                } else {
                    // New document
                    store.add(doc);
                    resolve({ doc, isNew: true });
                }
            };

            tx.onerror = () => reject(tx.error);
        });
    }

    async function updateDocumentMeta(docId, updates) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(['documents'], 'readwrite');
            const store = tx.objectStore('documents');
            const getRequest = store.get(docId);

            getRequest.onsuccess = () => {
                const doc = getRequest.result;
                if (doc) {
                    Object.assign(doc, updates);
                    store.put(doc);
                }
                resolve(doc);
            };

            tx.onerror = () => reject(tx.error);
        });
    }

    async function getDocument(docId) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(['documents'], 'readonly');
            const store = tx.objectStore('documents');
            const request = store.get(docId);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async function getAllDocuments() {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(['documents'], 'readonly');
            const store = tx.objectStore('documents');
            const request = store.getAll();

            request.onsuccess = () => {
                // Sort by lastOpened descending
                const docs = request.result.sort((a, b) => 
                    new Date(b.lastOpened) - new Date(a.lastOpened)
                );
                resolve(docs);
            };
            request.onerror = () => reject(request.error);
        });
    }

    async function deleteDocument(docId) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(['documents', 'annotations', 'viewerState', 'undoHistory'], 'readwrite');
            
            // Delete document
            tx.objectStore('documents').delete(docId);
            
            // Delete all annotations for this document
            const annotStore = tx.objectStore('annotations');
            const annotIndex = annotStore.index('docId');
            const annotRequest = annotIndex.openCursor(IDBKeyRange.only(docId));
            
            annotRequest.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    cursor.delete();
                    cursor.continue();
                }
            };

            // Delete viewer state
            tx.objectStore('viewerState').delete(docId);
            
            // Delete undo history
            tx.objectStore('undoHistory').delete(docId);

            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    }

    // ==================== ANNOTATION OPERATIONS ====================
    
    async function saveAnnotations(docId, pageNum, fabricJson, baseScale) {
        const id = `${docId}_page_${pageNum}`;
        
        // Normalize coordinates to PDF space (scale 1.0)
        const normalizedData = normalizeAnnotations(fabricJson, baseScale);
        
        const annotation = {
            id,
            docId,
            pageNum,
            data: normalizedData,
            baseScale: 1.0, // Always store at scale 1.0
            updatedAt: new Date().toISOString()
        };

        return new Promise((resolve, reject) => {
            const tx = db.transaction(['annotations', 'documents'], 'readwrite');
            const annotStore = tx.objectStore('annotations');
            annotStore.put(annotation);

            // Update document's hasAnnotations flag
            const docStore = tx.objectStore('documents');
            const getDoc = docStore.get(docId);
            
            getDoc.onsuccess = () => {
                const doc = getDoc.result;
                if (doc && !doc.hasAnnotations) {
                    doc.hasAnnotations = true;
                    doc.lastAnnotated = new Date().toISOString();
                    docStore.put(doc);
                }
            };

            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    }

    async function getAnnotations(docId, pageNum) {
        const id = `${docId}_page_${pageNum}`;
        
        return new Promise((resolve, reject) => {
            const tx = db.transaction(['annotations'], 'readonly');
            const store = tx.objectStore('annotations');
            const request = store.get(id);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async function getAllAnnotationsForDoc(docId) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(['annotations'], 'readonly');
            const store = tx.objectStore('annotations');
            const index = store.index('docId');
            const request = index.getAll(IDBKeyRange.only(docId));

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // ==================== COORDINATE NORMALIZATION ====================
    
    function normalizeAnnotations(fabricJson, currentScale) {
        if (!fabricJson || !fabricJson.objects) return fabricJson;
        
        const scaleFactor = 1 / currentScale;
        const normalized = JSON.parse(JSON.stringify(fabricJson));
        
        normalized.objects = normalized.objects.map(obj => {
            return scaleObject(obj, scaleFactor);
        });
        
        return normalized;
    }

    function denormalizeAnnotations(fabricJson, targetScale) {
        if (!fabricJson || !fabricJson.objects) return fabricJson;
        
        const scaleFactor = targetScale;
        const denormalized = JSON.parse(JSON.stringify(fabricJson));
        
        denormalized.objects = denormalized.objects.map(obj => {
            return scaleObject(obj, scaleFactor);
        });
        
        return denormalized;
    }

    function scaleObject(obj, scaleFactor) {
        const scaled = { ...obj };
        
        // Scale position
        if (scaled.left !== undefined) scaled.left *= scaleFactor;
        if (scaled.top !== undefined) scaled.top *= scaleFactor;
        
        // Scale dimensions
        if (scaled.width !== undefined) scaled.width *= scaleFactor;
        if (scaled.height !== undefined) scaled.height *= scaleFactor;
        if (scaled.radius !== undefined) scaled.radius *= scaleFactor;
        
        // Scale stroke width
        if (scaled.strokeWidth !== undefined) scaled.strokeWidth *= scaleFactor;
        
        // Scale path points for free drawing
        if (scaled.path) {
            scaled.path = scaled.path.map(cmd => {
                return cmd.map((val, idx) => {
                    if (idx === 0) return val; // Command letter
                    return typeof val === 'number' ? val * scaleFactor : val;
                });
            });
        }
        
        // Scale font size
        if (scaled.fontSize !== undefined) scaled.fontSize *= scaleFactor;
        
        return scaled;
    }

    // ==================== VIEWER STATE OPERATIONS ====================
    
    async function saveViewerState(docId, state) {
        const viewerState = {
            docId,
            currentPage: state.currentPage,
            scale: state.scale,
            fitMode: state.fitMode,
            scrollPosition: state.scrollPosition,
            updatedAt: new Date().toISOString()
        };

        return new Promise((resolve, reject) => {
            const tx = db.transaction(['viewerState'], 'readwrite');
            const store = tx.objectStore('viewerState');
            store.put(viewerState);

            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    }

    async function getViewerState(docId) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(['viewerState'], 'readonly');
            const store = tx.objectStore('viewerState');
            const request = store.get(docId);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // ==================== UNDO HISTORY OPERATIONS ====================
    
    async function saveUndoHistory(docId, undoStack, redoStack) {
        const history = {
            docId,
            undoStack: undoStack.slice(-50), // Keep last 50 operations
            redoStack: redoStack.slice(-50),
            updatedAt: new Date().toISOString()
        };

        return new Promise((resolve, reject) => {
            const tx = db.transaction(['undoHistory'], 'readwrite');
            const store = tx.objectStore('undoHistory');
            store.put(history);

            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    }

    async function getUndoHistory(docId) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(['undoHistory'], 'readonly');
            const store = tx.objectStore('undoHistory');
            const request = store.get(docId);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // ==================== STORAGE QUOTA ====================
    
    async function checkStorageQuota() {
        if (navigator.storage && navigator.storage.estimate) {
            const estimate = await navigator.storage.estimate();
            return {
                usage: estimate.usage,
                quota: estimate.quota,
                percentUsed: ((estimate.usage / estimate.quota) * 100).toFixed(2)
            };
        }
        return null;
    }

    // ==================== PUBLIC API ====================
    
    return {
        init: initDB,
        computeHash,
        
        // Documents
        saveDocument,
        getDocument,
        getAllDocuments,
        deleteDocument,
        updateDocumentMeta,
        
        // Annotations
        saveAnnotations,
        getAnnotations,
        getAllAnnotationsForDoc,
        normalizeAnnotations,
        denormalizeAnnotations,
        
        // Viewer State
        saveViewerState,
        getViewerState,
        
        // Undo History
        saveUndoHistory,
        getUndoHistory,
        
        // Utility
        checkStorageQuota
    };
})();

// Initialize on load
StorageService.init().catch(err => {
    console.error('Failed to initialize IndexedDB:', err);
});
