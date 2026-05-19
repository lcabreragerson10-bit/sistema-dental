// ============================================
// ARCHIVO 11: WHATSAPP - VERSIÓN COMPLETA Y CORREGIDA
// ============================================

const WhatsAppService = (function() {
    
    /* ========================================
       SECCIÓN 1: CONFIGURACIÓN
       ======================================== */
    const CONFIG = {
        prefijoInternacional: '502', // Guatemala por defecto
        mensajePorDefecto: `🦷 *RECORDATORIO DENTAL*

Hola *{nombre}*, te recordamos tu próxima cita.

📅 Fecha: {fecha}
⏰ Hora: {hora}
📍 Lugar: Clínica Dental

Por favor confirma tu asistencia.

¡Gracias!`
    };
    
    /* ========================================
       SECCIÓN 2: VARIABLES PRIVADAS
       ======================================== */
    let _ultimoEnvio = null;
    let _historialEnvios = [];
    
    /* ========================================
       SECCIÓN 3: INICIALIZACIÓN
       ======================================== */
    function init() {
        console.log('📱 WhatsAppService: Inicializando...');
        cargarHistorial();
        console.log('✅ WhatsAppService listo');
    }
    
    /* ========================================
       SECCIÓN 4: FUNCIÓN PRINCIPAL - ENVIAR RECORDATORIO
       ======================================== */
    function enviarRecordatorio(paciente) {
        // Validar paciente
        if (!paciente) {
            const seleccionado = window.AppState ? AppState.getPacienteSeleccionado() : null;
            if (!seleccionado) {
                mostrarNotificacion('Selecciona un paciente primero', 'warning');
                return;
            }
            paciente = seleccionado;
        }
        
        console.log('📱 WhatsApp para:', paciente.nombreCompleto);
        
        // Obtener teléfono
        let telefono = obtenerTelefonoPaciente(paciente);
        
        if (!telefono) {
            mostrarNotificacion('El paciente no tiene teléfono registrado', 'warning');
            return;
        }
        
        // Formatear número
        const numeroFormateado = formatearNumeroWhatsApp(telefono);
        
        // Obtener fecha sugerida (de tratamientos o actual)
        const fechaInfo = obtenerFechaSugerida(paciente);
        
        // Crear mensaje
        const mensaje = generarMensaje(paciente, fechaInfo.fecha, fechaInfo.hora);
        
        // Mostrar confirmación
        if (!confirmarEnvio(paciente, numeroFormateado, mensaje)) {
            return;
        }
        
        // Enviar WhatsApp
        const url = `https://wa.me/${numeroFormateado}?text=${encodeURIComponent(mensaje)}`;
        
        if (abrirURL(url)) {
            registrarEnvio(paciente, numeroFormateado, fechaInfo.fecha, fechaInfo.hora);
            mostrarNotificacion('📱 Abriendo WhatsApp...', 'info');
        }
    }
    
    /* ========================================
       SECCIÓN 5: FUNCIONES AUXILIARES
       ======================================== */
    
    // Obtener teléfono del paciente
    function obtenerTelefonoPaciente(paciente) {
        if (!paciente) return null;
        return paciente.telefono || (paciente.responsable?.telefono) || null;
    }
    
    // Formatear número para WhatsApp
    function formatearNumeroWhatsApp(telefono) {
        if (!telefono) return null;
        
        // Limpiar el número
        let numeroLimpio = telefono.toString().replace(/[\s\-\(\)\+]/g, '');
        
        // Si ya tiene código de país, dejarlo así
        if (numeroLimpio.startsWith('502') || numeroLimpio.startsWith('52')) {
            return numeroLimpio;
        }
        
        // Si empieza con 0, reemplazar por código de país
        if (numeroLimpio.startsWith('0')) {
            return CONFIG.prefijoInternacional + numeroLimpio.substring(1);
        }
        
        // Agregar código de país por defecto
        return CONFIG.prefijoInternacional + numeroLimpio;
    }
    
    // Obtener fecha sugerida (de tratamientos)
    function obtenerFechaSugerida(paciente) {
        // Buscar en tratamientos
        if (paciente.tratamientos && paciente.tratamientos.length > 0) {
            const tratamientoConFecha = paciente.tratamientos.find(t => t.fecha && t.fecha.trim() !== '');
            if (tratamientoConFecha && tratamientoConFecha.fecha) {
                return {
                    fecha: formatearFecha(tratamientoConFecha.fecha),
                    hora: '09:00'
                };
            }
        }
        
        // Si no hay, usar fecha actual
        const hoy = new Date();
        return {
            fecha: `${hoy.getDate()}/${hoy.getMonth()+1}/${hoy.getFullYear()}`,
            hora: 'Por confirmar'
        };
    }
    
    // Formatear fecha YYYY-MM-DD a DD/MM/YYYY
    function formatearFecha(fecha) {
        if (!fecha) return 'Fecha no especificada';
        
        // Si ya está en formato DD/MM/YYYY
        if (fecha.includes('/')) return fecha;
        
        // Convertir de YYYY-MM-DD a DD/MM/YYYY
        const partes = fecha.split('-');
        if (partes.length === 3) {
            return `${partes[2]}/${partes[1]}/${partes[0]}`;
        }
        
        return fecha;
    }
    
    // Generar mensaje
    function generarMensaje(paciente, fecha, hora) {
        let mensaje = CONFIG.mensajePorDefecto;
        
        mensaje = mensaje
            .replace(/{nombre}/g, paciente.nombreCompleto || 'Paciente')
            .replace(/{fecha}/g, fecha)
            .replace(/{hora}/g, hora)
            .replace(/{codigo}/g, paciente.codigo || 'S/C')
            .replace(/{telefono}/g, paciente.telefono || 'No registrado')
            .replace(/{edad}/g, paciente.edad || '?');
        
        return mensaje;
    }
    
    // Confirmar envío
    function confirmarEnvio(paciente, numero, mensaje) {
        return confirm(
            `📱 ¿ENVIAR WHATSAPP?\n\n` +
            `Paciente: ${paciente.nombreCompleto}\n` +
            `Código: ${paciente.codigo || 'S/C'}\n` +
            `📞 Número: ${numero}\n\n` +
            `📝 Mensaje:\n${mensaje}\n\n` +
            `¿Confirmar?`
        );
    }
    
    // Abrir URL
    function abrirURL(url) {
        try {
            if (window.electron?.shell?.openExternal) {
                window.electron.shell.openExternal(url);
                return true;
            } else {
                const ventana = window.open(url, '_blank');
                if (!ventana) {
                    const link = document.createElement('a');
                    link.href = url;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                }
                return true;
            }
        } catch (error) {
            console.error('Error abriendo URL:', error);
            mostrarNotificacion('Error al abrir WhatsApp', 'error');
            return false;
        }
    }
    
    // Mostrar notificación
    function mostrarNotificacion(mensaje, tipo) {
        if (window.AppUI) {
            AppUI.mostrarNotificacion(mensaje, tipo);
        } else {
            alert(mensaje);
        }
    }
    
    /* ========================================
       SECCIÓN 6: HISTORIAL
       ======================================== */
    
    // Registrar envío
    function registrarEnvio(paciente, telefono, fecha, hora) {
        const envio = {
            paciente: paciente.nombreCompleto,
            telefono: telefono,
            fecha: fecha,
            hora: hora,
            timestamp: new Date().toLocaleString()
        };
        
        _ultimoEnvio = envio;
        _historialEnvios.push(envio);
        guardarHistorial();
    }
    
    // Guardar historial en localStorage
    function guardarHistorial() {
        try {
            const historialLimitado = _historialEnvios.slice(-20); // Guardar últimos 20
            localStorage.setItem('whatsapp_historial', JSON.stringify(historialLimitado));
        } catch (e) {
            console.warn('No se pudo guardar el historial');
        }
    }
    
    // Cargar historial desde localStorage
    function cargarHistorial() {
        try {
            const historial = localStorage.getItem('whatsapp_historial');
            if (historial) {
                _historialEnvios = JSON.parse(historial);
                console.log(`📋 Historial cargado: ${_historialEnvios.length} envíos`);
            }
        } catch (e) {
            console.warn('No se pudo cargar el historial');
        }
    }
    
    // Ver historial
    function verHistorial() {
        if (_historialEnvios.length === 0) {
            mostrarNotificacion('📭 No hay envíos en el historial', 'info');
            return;
        }
        
        let texto = '📱 ÚLTIMOS ENVÍOS\n\n';
        _historialEnvios.slice(-10).reverse().forEach((envio, i) => {
            texto += `${i+1}. ${envio.paciente}\n   📞 ${envio.telefono}\n   📅 ${envio.fecha}\n\n`;
        });
        
        // Mostrar en consola y alert
        console.log(texto);
        alert(texto);
    }
    
    /* ========================================
       SECCIÓN 7: FUNCIÓN DE PRUEBA
       ======================================== */
    function probar() {
        const pacientePrueba = {
            nombreCompleto: "Paciente de Prueba",
            telefono: "50212345678",
            codigo: "TEST-123",
            tratamientos: [{ fecha: "2024-12-25" }]
        };
        enviarRecordatorio(pacientePrueba);
    }
    
    /* ========================================
       SECCIÓN 8: API PÚBLICA
       ======================================== */
    return {
        init,
        enviarRecordatorio,
        verHistorial,
        probar,
        // Funciones útiles para debugging
        formatearNumero: formatearNumeroWhatsApp,
        obtenerTelefono: obtenerTelefonoPaciente
    };
    
})();

// ============================================
// SECCIÓN 9: EXPORTAR GLOBALMENTE
// ============================================
window.WhatsAppService = WhatsAppService;

// NOTA: La inicialización se hará desde 10-app.init.js
// No llamar a init() aquí para evitar problemas de orden
console.log('✅ WhatsAppService cargado (esperando inicialización)');