// ============================================
// ARCHIVO 09: GOOGLE CALENDAR - VERSIÓN MEJORADA
// ============================================

const CalendarService = (function() {
    
    function agendarCita(paciente) {
        // Obtener paciente si no se proporcionó
        if (!paciente) {
            const seleccionado = window.AppState ? AppState.getPacienteSeleccionado() : null;
            if (!seleccionado) {
                if (window.AppUI) AppUI.mostrarNotificacion('Selecciona un paciente primero', 'warning');
                return;
            }
            paciente = seleccionado;
        }
        
        console.log('📅 Google Calendar para:', paciente.nombreCompleto);
        
        // Usar fecha actual + 1 día
        const manana = new Date();
        manana.setDate(manana.getDate() + 1);
        const fecha = `${manana.getFullYear()}-${String(manana.getMonth() + 1).padStart(2, '0')}-${String(manana.getDate()).padStart(2, '0')}`;
        const hora = '09:00';
        
        // Usar confirm
        const confirmar = confirm(
            `📅 ¿AGENDAR CITA EN GOOGLE CALENDAR?\n\n` +
            `Paciente: ${paciente.nombreCompleto}\n` +
            `Código: ${paciente.codigo || 'S/C'}\n` +
            `Fecha: ${fecha}\n` +
            `Hora: ${hora}\n\n` +
            `¿Confirmar?`
        );
        
        if (!confirmar) return;
        
        // Crear título y descripción
        const titulo = `Cita Dental: ${paciente.nombreCompleto}`;
        const descripcion = `Paciente: ${paciente.nombreCompleto}
Código: ${paciente.codigo || 'S/C'}
Teléfono: ${paciente.telefono || 'No registrado'}
Edad: ${paciente.edad || 'N/A'} años`;

        // Calcular hora fin (1 hora después)
        const [h, m] = hora.split(':');
        let horaFin = parseInt(h) + 1;
        if (horaFin > 23) horaFin = 23;
        const horaFinStr = `${String(horaFin).padStart(2, '0')}:${m}`;
        
        // Formato para Google Calendar
        const fechaFormato = fecha.replace(/-/g, '');
        const horaInicio = hora.replace(':', '');
        const horaFin2 = horaFinStr.replace(':', '');
        
        // URL de Google Calendar
        const url = `https://calendar.google.com/calendar/render?action=TEMPLATE` +
                    `&text=${encodeURIComponent(titulo)}` +
                    `&dates=${fechaFormato}T${horaInicio}00/${fechaFormato}T${horaFin2}00` +
                    `&details=${encodeURIComponent(descripcion)}` +
                    `&location=Clínica Dental`;
        
        console.log('🔗 URL generada:', url);
        
        // ========================================
        // INTENTAR ABRIR DE DIFERENTES FORMAS
        // ========================================
        try {
            // Opción 1: Usar electron.shell (si está disponible)
            if (window.electron?.shell?.openExternal) {
                window.electron.shell.openExternal(url);
                if (window.AppUI) AppUI.mostrarNotificacion('📅 Abriendo Google Calendar...', 'info');
            }
            // Opción 2: Usar window.open
            else {
                const ventana = window.open(url, '_blank');
                if (!ventana) {
                    // Si window.open falla (pop-up bloqueado), usar método alternativo
                    const link = document.createElement('a');
                    link.href = url;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                }
                if (window.AppUI) AppUI.mostrarNotificacion('📅 Abriendo Google Calendar...', 'info');
            }
        } catch (error) {
            console.error('Error abriendo URL:', error);
            if (window.AppUI) AppUI.mostrarNotificacion('Error al abrir Google Calendar', 'error');
        }
    }
    
    return {
        agendarCita
    };
})();

window.CalendarService = CalendarService;
console.log('✅ CalendarService cargado correctamente');