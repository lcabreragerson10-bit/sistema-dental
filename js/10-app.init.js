// ============================================
// ARCHIVO 10: INICIALIZACIÓN - VERSIÓN SIN CONFIRMACIÓN AL RECARGAR
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Iniciando Sistema Dental...');
    
    // Inicializar UI primero
    if (window.AppUI) {
        try {
            AppUI.init();
            console.log('✅ UI inicializada');
        } catch (e) {
            console.error('Error en UI:', e);
        }
    }
    
    // Inicializar servicios
    const servicios = [
        { nombre: 'PacienteService', obj: window.PacienteService, init: true },
        { nombre: 'TratamientoService', obj: window.TratamientoService, init: true },
        { nombre: 'RadiografiaService', obj: window.RadiografiaService, init: true },
        { nombre: 'WhatsAppService', obj: window.WhatsAppService, init: true }
    ];
    
    servicios.forEach(s => {
        if (s.obj) {
            try {
                if (s.init && s.obj.init) s.obj.init();
                console.log(`✅ ${s.nombre} inicializado`);
            } catch (e) {
                console.error(`Error en ${s.nombre}:`, e);
            }
        } else {
            console.warn(`⚠️ ${s.nombre} no disponible`);
        }
    });
    
    // Cargar datos
    if (window.PacienteService && PacienteService.cargarListaPacientes) {
        PacienteService.cargarListaPacientes().catch(console.error);
    }
    
    // Configurar eventos
    configurarEventosBasicos();
    configurarToggleEstadisticas();
    
    console.log('✅ Proceso de inicio completado');
    if (window.AppUI) AppUI.mostrarNotificacion?.('✨ Sistema listo', 'success');
});

function configurarToggleEstadisticas() {
    console.log('📊 Configurando toggle de estadísticas...');
    
    const btnToggle = document.getElementById('btnToggleStats');
    const sidebarStats = document.querySelector('.sidebar-stats');
    
    if (!btnToggle || !sidebarStats) {
        console.warn('⚠️ No se encontraron elementos para toggle de estadísticas');
        return;
    }
    
    // Cargar estado guardado
    const statsOcultas = localStorage.getItem('stats_ocultas') === 'true';
    
    if (statsOcultas) {
        sidebarStats.classList.add('hidden');
        btnToggle.classList.add('stats-visible');
        btnToggle.title = 'Mostrar estadísticas';
    } else {
        btnToggle.title = 'Ocultar estadísticas';
    }
    
    btnToggle.addEventListener('click', () => {
        sidebarStats.classList.toggle('hidden');
        btnToggle.classList.toggle('stats-visible');
        
        const ocultas = sidebarStats.classList.contains('hidden');
        localStorage.setItem('stats_ocultas', ocultas);
        
        btnToggle.title = ocultas ? 'Mostrar estadísticas' : 'Ocultar estadísticas';
        
        console.log('📊 Estadísticas', ocultas ? 'ocultadas' : 'mostradas');
    });
    
    console.log('✅ Toggle de estadísticas configurado');
}

function configurarEventosBasicos() {
    console.log('🔧 Configurando eventos básicos...');
    
    // Botón nuevo paciente
    const btnNuevo = document.getElementById('btnNuevoPaciente');
    if (btnNuevo && window.PacienteService) {
        const nuevoBtn = btnNuevo.cloneNode(true);
        btnNuevo.parentNode.replaceChild(nuevoBtn, btnNuevo);
        nuevoBtn.addEventListener('click', (e) => {
            e.preventDefault();
            PacienteService.nuevoPaciente();
        });
        console.log('✅ Botón nuevo paciente configurado');
    }
    
    // Buscador
    const buscador = document.getElementById('buscarpaciente');
    if (buscador && window.AppUI) {
        buscador.addEventListener('input', () => AppUI.buscarPaciente?.());
        buscador.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                buscador.value = '';
                AppUI.buscarPaciente?.();
            }
        });
        console.log('✅ Buscador configurado');
    }
    
    // Botón generar código
    const btnGenerarCodigo = document.getElementById('btnGenerarCodigo');
    if (btnGenerarCodigo && window.PacienteService) {
        const nuevoBtn = btnGenerarCodigo.cloneNode(true);
        btnGenerarCodigo.parentNode.replaceChild(nuevoBtn, btnGenerarCodigo);
        nuevoBtn.addEventListener('click', () => {
            if (!AppState?.isEditando?.()) {
                PacienteService.generarNuevoCodigo();
                AppUI?.mostrarNotificacion?.('Nuevo código generado', 'success');
            } else {
                AppUI?.mostrarNotificacion?.('No puedes cambiar el código en modo edición', 'warning');
            }
        });
        console.log('✅ Botón generar código configurado');
    }
    
    // Botones de edición
    const btnGuardarEdicion = document.getElementById('btnGuardarEdicion');
    if (btnGuardarEdicion && window.PacienteService) {
        const nuevoBtn = btnGuardarEdicion.cloneNode(true);
        btnGuardarEdicion.parentNode.replaceChild(nuevoBtn, btnGuardarEdicion);
        nuevoBtn.addEventListener('click', (e) => {
            e.preventDefault();
            PacienteService.guardarTodo();
        });
        console.log('✅ Botón guardar edición configurado');
    }
    
    const btnCancelarEdicion = document.getElementById('btnCancelarEdicionGlobal');
    if (btnCancelarEdicion && window.PacienteService) {
        const nuevoBtn = btnCancelarEdicion.cloneNode(true);
        btnCancelarEdicion.parentNode.replaceChild(nuevoBtn, btnCancelarEdicion);
        nuevoBtn.addEventListener('click', (e) => {
            e.preventDefault();
            PacienteService.cancelarEdicion();
        });
        console.log('✅ Botón cancelar edición configurado');
    }
    
    // Logo interactivo
    const logo = document.getElementById('logoPrincipal');
    if (logo && window.PacienteService) {
        logo.addEventListener('dblclick', () => {
            if (AppState?.isEditando?.()) {
                if (confirm('¿Cancelar edición y volver al inicio?')) {
                    PacienteService.cancelarEdicion();
                }
            } else {
                PacienteService.limpiarFormularioConfirmado?.();
            }
        });
        console.log('✅ Logo interactivo configurado');
    }
    
    // Atajos de teclado
    document.addEventListener('keydown', (e) => {
        // Ctrl+N = Nuevo paciente
        if (e.ctrlKey && e.key === 'n' && window.PacienteService) {
            e.preventDefault();
            PacienteService.nuevoPaciente();
        }
        
        // Ctrl+F = Buscar
        if (e.ctrlKey && e.key === 'f') {
            e.preventDefault();
            document.getElementById('buscarpaciente')?.focus();
        }
        
        // F2 = Editar
        if (e.key === 'F2' && window.PacienteService) {
            e.preventDefault();
            const seleccionado = AppState?.getPacienteSeleccionado?.();
            if (seleccionado) {
                PacienteService.editarPaciente(seleccionado);
            } else {
                AppUI?.mostrarNotificacion?.('Selecciona un paciente primero', 'warning');
            }
        }
        
        // Ctrl+W = WhatsApp
        if (e.ctrlKey && e.key === 'w' && window.WhatsAppService) {
            e.preventDefault();
            const seleccionado = AppState?.getPacienteSeleccionado?.();
            if (seleccionado) {
                WhatsAppService.enviarRecordatorio(seleccionado);
            } else {
                AppUI?.mostrarNotificacion?.('Selecciona un paciente primero', 'warning');
            }
        }
    });
    
    console.log('✅ Eventos configurados correctamente');
}

// Funciones de debug
window.debug = {
    estado: () => {
        console.log('Editando:', AppState?.isEditando?.());
        console.log('Paciente:', AppState?.getPacienteSeleccionado?.()?.nombreCompleto);
        console.log('Total:', AppState?.getPacientes?.().length);
    },
    servicios: () => {
        console.log('=== SERVICIOS DISPONIBLES ===');
        console.log('AppState:', !!window.AppState);
        console.log('DatabaseService:', !!window.DatabaseService);
        console.log('AppUI:', !!window.AppUI);
        console.log('PacienteService:', !!window.PacienteService);
        console.log('TratamientoService:', !!window.TratamientoService);
        console.log('RadiografiaService:', !!window.RadiografiaService);
        console.log('==============================');
    },
    radiografias: () => {
        console.log('📸 Radiografías temporales:', RadiografiaService?.getTemporales?.());
    }
};

// Manejar acciones del menú de Electron
if (window.electronAPI) {
    window.electronAPI.onMenuAction((action) => {
        console.log('📋 Acción del menú:', action);
        switch(action) {
            case 'nuevo-paciente': 
                PacienteService?.nuevoPaciente?.(); 
                break;
            case 'guardar': 
                if (AppState?.isEditando?.()) {
                    PacienteService?.guardarTodo?.();
                } else {
                    PacienteService?.guardarNuevoPaciente?.();
                }
                break;
            case 'exportar-pdf':
                const s = AppState?.getPacienteSeleccionado?.();
                if (s && window.PDFService) {
                    PDFService.exportarPDF(s);
                } else {
                    AppUI?.mostrarNotificacion?.('Selecciona un paciente', 'warning');
                }
                break;
        }
    });
}

// NOTA: El evento beforeunload ha sido ELIMINADO para permitir recargas sin confirmación

console.log('✅ Archivo 10-app.init.js cargado');