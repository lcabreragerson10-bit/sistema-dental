// ============================================
// ARCHIVO 01: CONFIGURACIÓN GLOBAL
// ============================================
// UBICACIÓN: js/01-app.config.js
// PROPÓSITO: Configuración general y utilidades
// ============================================

/* ============================================
   SECCIÓN 1.1: CONFIGURACIÓN PRINCIPAL
   ============================================ */
const APP_CONFIG = {
    version: '4.0.0',
    nombre: 'Sistema Dental XC',
    autor: 'YrsN_Ap',
    
    /* ========================================
       SECCIÓN 1.2: LÍMITES DEL SISTEMA
       ======================================== */
    limites: {
        fotoMaxSize: 20 * 1024 * 1024, // 20MB
        fotoTiposPermitidos: ['image/jpeg', 'image/png', 'image/jpg'],
        edadMinima: 0,
        edadMaxima: 120,
        edadResponsableMinima: 18
    },
    
    /* ========================================
       SECCIÓN 1.3: COLORES DEL SISTEMA
       ======================================== */
    colores: {
        primary: '#2A9D8F',
        secondary: '#264653',
        accent: '#E9C46A',
        success: '#4CAF50',
        error: '#E76F51',
        warning: '#F4A261',
        info: '#6C63FF'
    }
};

/* ============================================
   SECCIÓN 2: UTILIDADES GLOBALES
   ============================================ */
const AppUtils = {
    
    /* ========================================
       SECCIÓN 2.1: GENERAR CÓDIGO PACIENTE
       FORMATO: ASD-12345 (3 letras + 5 números)
       ======================================== */
    generarCodigoPaciente() {
        const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const numeros = '0123456789';
        let codigo = '';
        
        // 2.1.1: Generar 3 letras aleatorias
        for (let i = 0; i < 3; i++) {
            codigo += letras.charAt(Math.floor(Math.random() * letras.length));
        }
        
        codigo += '-';
        
        // 2.1.2: Generar 5 números aleatorios
        for (let i = 0; i < 5; i++) {
            codigo += numeros.charAt(Math.floor(Math.random() * numeros.length));
        }
        
        return codigo;
    },
    
    /* ========================================
       SECCIÓN 2.2: FECHA Y HORA ACTUAL
       ======================================== */
    getFechaHoraActual() {
        const ahora = new Date();
        const year = ahora.getFullYear();
        const month = String(ahora.getMonth() + 1).padStart(2, '0');
        const day = String(ahora.getDate()).padStart(2, '0');
        const hours = String(ahora.getHours()).padStart(2, '0');
        const minutes = String(ahora.getMinutes()).padStart(2, '0');
        
        return {
            fechaHora: `${year}-${month}-${day}T${hours}:${minutes}`,
            fecha: `${day}/${month}/${year}`,
            hora: `${hours}:${minutes}`
        };
    },
    
    /* ========================================
       SECCIÓN 2.3: ESCAPAR HTML (seguridad XSS)
       ======================================== */
    escapeHTML(text) {
        if (!text && text !== 0) return '';
        const div = document.createElement('div');
        div.textContent = String(text);
        return div.innerHTML;
    },
    
    /* ========================================
       SECCIÓN 2.4: CONVERTIR DATAURL A BLOB
       ======================================== */
    dataURLtoBlob(dataUrl) {
        if (!dataUrl) return new Blob();
        
        try {
            const arr = dataUrl.split(',');
            const mime = arr[0].match(/:(.*?);/)[1];
            const bstr = atob(arr[1]);
            let n = bstr.length;
            const u8arr = new Uint8Array(n);
            
            while (n--) {
                u8arr[n] = bstr.charCodeAt(n);
            }
            
            return new Blob([u8arr], { type: mime });
        } catch (error) {
            console.error('Error convirtiendo DataURL a Blob:', error);
            return new Blob();
        }
    },
    
    /* ========================================
       SECCIÓN 2.5: VALIDAR EMAIL
       ======================================== */
    validarEmail(email) {
        if (!email) return true;
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },
    
    /* ========================================
       SECCIÓN 2.6: FORMATEAR TAMAÑO DE ARCHIVO
       ======================================== */
    formatearTamaño(bytes) {
        if (!bytes) return '0 B';
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    },
    
    /* ========================================
       SECCIÓN 2.7: FORMATEAR MONEDA (QUETZALES)
       ======================================== */
    formatearMoneda(valor) {
        if (valor === null || valor === undefined || valor === '') return 'Q0.00';
        const num = parseFloat(valor) || 0;
        return 'Q' + num.toFixed(2);
    }
};

// ============================================
// SECCIÓN 3: EXPORTAR GLOBALMENTE
// ============================================
window.APP_CONFIG = APP_CONFIG;
window.AppUtils = AppUtils;