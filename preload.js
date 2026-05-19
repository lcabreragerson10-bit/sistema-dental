// ============================================
// preload.js - PUENTE SEGURO ENTRE ELECTRON Y EL FRONTEND
// ============================================

const { contextBridge, ipcRenderer, shell } = require('electron');

// Exponer API segura al frontend
contextBridge.exposeInMainWorld('electronAPI', {
    // ========================================
    // BASE DE DATOS
    // ========================================
    dbQuery: (sql, params) => ipcRenderer.invoke('db-query', sql, params),
    dbRun: (sql, params) => ipcRenderer.invoke('db-run', sql, params),
    
    // ========================================
    // PDF
    // ========================================
    savePDF: (htmlContent, fileName, code) => 
        ipcRenderer.invoke('save-pdf', htmlContent, fileName, code),
    
    // ========================================
    // DIÁLOGOS DEL SISTEMA
    // ========================================
    showMessageBox: (options) => ipcRenderer.invoke('show-message-box', options),
    showOpenDialog: (options) => ipcRenderer.invoke('show-open-dialog', options),
    showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options),
    showErrorBox: (title, content) => ipcRenderer.invoke('show-error-box', title, content),
    
    // ========================================
    // INFORMACIÓN DE LA APP
    // ========================================
    getAppInfo: () => ipcRenderer.invoke('get-app-info'),
    
    // ========================================
    // CONTROL DE ZOOM
    // ========================================
    zoomIn: () => ipcRenderer.invoke('zoom-in'),
    zoomOut: () => ipcRenderer.invoke('zoom-out'),
    zoomReset: () => ipcRenderer.invoke('zoom-reset'),
    
    // ========================================
    // ACCIONES DE MENÚ
    // ========================================
    onMenuAction: (callback) => {
        ipcRenderer.on('menu-action', (event, action) => callback(action));
    }
});

// ========================================
// EXPONER SHELL DIRECTAMENTE (CORREGIDO)
// ========================================
contextBridge.exposeInMainWorld('electron', {
    shell: {
        openExternal: (url) => shell.openExternal(url) // ← ESTO ES LO CORRECTO
    }
});

// Información del sistema
contextBridge.exposeInMainWorld('systemInfo', {
    platform: process.platform,
    versions: {
        node: process.versions.node,
        chrome: process.versions.chrome,
        electron: process.versions.electron
    }
});

console.log('✅ Preload cargado correctamente');