// ============================================
// ARCHIVO 05: PACIENTE SERVICE - VERSIÓN SIMPLE CON RECARGA DE IMÁGENES
// ============================================

console.log('📁 Cargando 05-app.paciente.js...');

const PacienteService = (function() {
    console.log('✅ PacienteService: Creando objeto...');
    
    /* ========================================
       SECCIÓN 1: INICIALIZACIÓN
       ======================================== */
    function init() {
        console.log('✅ PacienteService.init() llamado');
        generarNuevoCodigo();
        setFechaRegistroActual();
        cargarListaPacientes();
        initEditIndicator();
        initKeyboardShortcuts();
        initResponsableVisibility();
        initBotonesNuevoPaciente();
        ocultarEditIndicator();
    }
    
    /* ========================================
       SECCIÓN 1.5: INICIALIZAR BOTONES
       ======================================== */
    function initBotonesNuevoPaciente() {
        console.log('🔘 Inicializando botones...');
        
        const btnGuardarNuevo = document.getElementById('btnGuardarNuevoPaciente');
        if (btnGuardarNuevo) {
            btnGuardarNuevo.addEventListener('click', (e) => {
                e.preventDefault();
                guardarNuevoPaciente();
            });
        }
        
        const btnLimpiar = document.getElementById('btnLimpiarFormulario');
        if (btnLimpiar) {
            btnLimpiar.addEventListener('click', (e) => {
                e.preventDefault();
                limpiarFormularioConfirmado();
            });
        }
    }
    
    /* ========================================
       SECCIÓN 2: CÓDIGO Y FECHA
       ======================================== */
    function generarNuevoCodigo() {
        const codigoInput = document.getElementById('CodigoPaciente');
        if (codigoInput && !AppState?.isEditando?.()) {
            codigoInput.value = AppUtils?.generarCodigoPaciente?.() || 'TEST-12345';
        }
    }
    
    function setFechaRegistroActual() {
        const fechaInput = document.getElementById('fechaRegistro');
        if (fechaInput) {
            const ahora = new Date();
            const year = ahora.getFullYear();
            const month = String(ahora.getMonth() + 1).padStart(2, '0');
            const day = String(ahora.getDate()).padStart(2, '0');
            const hours = String(ahora.getHours()).padStart(2, '0');
            const minutes = String(ahora.getMinutes()).padStart(2, '0');
            fechaInput.value = `${year}-${month}-${day}T${hours}:${minutes}`;
        }
    }
    
    /* ========================================
       SECCIÓN 3: VISIBILIDAD RESPONSABLE
       ======================================== */
    function initResponsableVisibility() {
        const responsableSection = document.getElementById('responsable-section');
        if (responsableSection) {
            responsableSection.style.display = 'block';
        }
    }
    
    /* ========================================
       SECCIÓN 4: INDICADOR DE EDICIÓN
       ======================================== */
    function initEditIndicator() {
        const btnCancelar = document.getElementById('btnCancelarEdicionGlobal');
        const btnGuardar = document.getElementById('btnGuardarEdicion');
        
        if (btnCancelar) btnCancelar.addEventListener('click', cancelarEdicion);
        if (btnGuardar) btnGuardar.addEventListener('click', guardarTodo);
    }
    
    function mostrarEditIndicator(paciente) {
        const indicator = document.getElementById('edit-indicator');
        const textSpan = document.getElementById('edit-indicator-text');
        
        if (indicator && textSpan && paciente) {
            textSpan.innerHTML = `✏️ EDITANDO: ${paciente.nombreCompleto || ''}`;
            indicator.style.display = 'block';
            document.body.classList.add('editing-mode');
        }
    }
    
    function ocultarEditIndicator() {
        const indicator = document.getElementById('edit-indicator');
        if (indicator) {
            indicator.style.display = 'none';
            document.body.classList.remove('editing-mode');
        }
    }
    
    /* ========================================
       SECCIÓN 5: ATAJOS DE TECLADO
       ======================================== */
    function initKeyboardShortcuts() {
        document.addEventListener('keydown', function(e) {
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                if (AppState?.isEditando?.()) {
                    guardarTodo();
                } else {
                    guardarNuevoPaciente();
                }
            }
            if (e.ctrlKey && e.key === 'l' && !AppState?.isEditando?.()) {
                e.preventDefault();
                limpiarFormularioConfirmado();
            }
            if (e.key === 'Escape' && AppState?.isEditando?.()) {
                e.preventDefault();
                cancelarEdicion();
            }
        });
    }
    
    /* ========================================
       SECCIÓN 6: VALIDACIONES
       ======================================== */
    function validarCamposObligatorios() {
        const campos = [
            { id: 'primerNombre', nombre: 'Primer Nombre' },
            { id: 'apellidos', nombre: 'Apellidos' },
            { id: 'edad', nombre: 'Edad' },
            { id: 'sexo', nombre: 'Sexo' }
        ];
        
        let valido = true;
        let camposFaltantes = [];
        
        campos.forEach(c => {
            const elemento = document.getElementById(c.id);
            if (!elemento || !elemento.value) {
                valido = false;
                camposFaltantes.push(c.nombre);
                if (elemento) {
                    elemento.style.borderColor = 'red';
                    elemento.style.borderWidth = '2px';
                    setTimeout(() => {
                        elemento.style.borderColor = '';
                        elemento.style.borderWidth = '';
                    }, 3000);
                }
            }
        });
        
        if (!valido) {
            AppUI?.mostrarNotificacion?.('Campos obligatorios: ' + camposFaltantes.join(', '), 'warning');
        }
        
        return valido;
    }
    
    /* ========================================
       SECCIÓN 7: OBTENER DATOS DEL FORMULARIO
       ======================================== */
    function obtenerDatosPaciente() {
        const fechaHora = AppUtils?.getFechaHoraActual?.() || {
            fecha: new Date().toLocaleDateString('es-ES'),
            hora: new Date().toLocaleTimeString('es-ES')
        };
        
        const condiciones = [];
        document.querySelectorAll('.medical-condition:checked').forEach(cb => {
            condiciones.push(cb.value);
        });
        
        let tratamientos = [];
        if (window.TratamientoService) {
            tratamientos = TratamientoService.obtenerTratamientos();
            console.log('📊 Tratamientos obtenidos del formulario:', tratamientos.length);
        }
        
        const pacienteSeleccionado = AppState?.getPacienteSeleccionado?.();
        
        return {
            id: pacienteSeleccionado?.id || null,
            codigo: document.getElementById('CodigoPaciente')?.value || '',
            fechaRegistro: document.getElementById('fechaRegistro')?.value || fechaHora.fechaHora,
            primerNombre: document.getElementById('primerNombre')?.value || '',
            segundoNombre: document.getElementById('segundoNombre')?.value || '',
            apellidos: document.getElementById('apellidos')?.value || '',
            nombreCompleto: `${document.getElementById('primerNombre')?.value || ''} ${document.getElementById('segundoNombre')?.value || ''} ${document.getElementById('apellidos')?.value || ''}`.trim(),
            edad: parseInt(document.getElementById('edad')?.value) || 0,
            sexo: document.getElementById('sexo')?.value === 'M' ? 'Masculino' : 
                  document.getElementById('sexo')?.value === 'F' ? 'Femenino' : '',
            telefono: document.getElementById('telefono')?.value || '',
            origen: document.getElementById('origen')?.value || '',
            direccion: document.getElementById('direccion')?.value || '',
            dpi: document.getElementById('dpiPaciente')?.value || '',
            ocupacion: document.getElementById('ocupacion')?.value || '',
            email: document.getElementById('email')?.value || '',
            estadoCivil: document.getElementById('estadoCivil')?.value || '',
            
            responsable: {
                nombre: document.getElementById('nombrePr')?.value || '',
                dpi: document.getElementById('dpiPr')?.value || '',
                sexo: document.getElementById('sexoPr')?.value === 'M' ? 'Masculino' : 
                      document.getElementById('sexoPr')?.value === 'F' ? 'Femenino' : '',
                edad: parseInt(document.getElementById('edadPr')?.value) || null,
                parentesco: document.getElementById('parentesco')?.value || '',
                telefono: document.getElementById('telefonoPr')?.value || ''
            },
            
            historiaMedica: {
                medicamentos: document.getElementById('medicamentosActuales')?.value || '',
                condiciones: condiciones,
                observaciones: document.getElementById('observacionesMedicas')?.value || ''
            },
            
            tratamientos: tratamientos,
            
            fecha: fechaHora.fecha,
            hora: fechaHora.hora
        };
    }
    
    /* ========================================
       SECCIÓN 8: CARGAR DATOS EN FORMULARIO
       ======================================== */
    function cargarDatosEnFormulario(paciente) {
        if (!paciente) return;
        
        const setValue = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.value = val || '';
        };
        
        setValue('CodigoPaciente', paciente.codigo);
        setValue('fechaRegistro', paciente.fechaRegistro);
        setValue('primerNombre', paciente.primerNombre);
        setValue('segundoNombre', paciente.segundoNombre);
        setValue('apellidos', paciente.apellidos);
        setValue('edad', paciente.edad);
        setValue('sexo', paciente.sexo === 'Masculino' ? 'M' : paciente.sexo === 'Femenino' ? 'F' : '');
        setValue('telefono', paciente.telefono);
        setValue('origen', paciente.origen);
        setValue('direccion', paciente.direccion);
        setValue('dpiPaciente', paciente.dpi);
        setValue('ocupacion', paciente.ocupacion);
        setValue('email', paciente.email);
        setValue('estadoCivil', paciente.estadoCivil);
        
        if (paciente.responsable) {
            setValue('nombrePr', paciente.responsable.nombre);
            setValue('dpiPr', paciente.responsable.dpi);
            setValue('sexoPr', paciente.responsable.sexo === 'Masculino' ? 'M' : 
                         paciente.responsable.sexo === 'Femenino' ? 'F' : '');
            setValue('edadPr', paciente.responsable.edad);
            setValue('parentesco', paciente.responsable.parentesco);
            setValue('telefonoPr', paciente.responsable.telefono);
        }
        
        if (paciente.historiaMedica) {
            setValue('medicamentosActuales', paciente.historiaMedica.medicamentos);
            setValue('observacionesMedicas', paciente.historiaMedica.observaciones);
            
            document.querySelectorAll('.medical-condition').forEach(cb => {
                cb.checked = paciente.historiaMedica.condiciones?.includes(cb.value) || false;
            });
        }
    }
    
    /* ========================================
       SECCIÓN 9: CARGAR LISTA DE PACIENTES
       ======================================== */
    async function cargarListaPacientes() {
        console.log('📋 cargarListaPacientes() llamado');
        try {
            if (window.DatabaseService) {
                const pacientes = await window.DatabaseService.cargarPacientes();
                if (window.AppState) AppState.setPacientes(pacientes);
                if (window.AppUI) AppUI.actualizarListaPacientes();
            }
        } catch (error) {
            console.error('Error cargando lista:', error);
        }
    }
    
    /* ========================================
       SECCIÓN 10: LIMPIAR FORMULARIOS
       ======================================== */
    function limpiarFormularioConfirmado() {
        if (AppState?.isEditando?.()) {
            AppUI?.mostrarNotificacion?.('No puedes limpiar mientras editas', 'warning');
            return;
        }
        
        if (confirm('¿Limpiar formulario?')) {
            limpiarFormularios();
            AppUI?.mostrarNotificacion?.('Formulario limpiado', 'success');
        }
    }
    
    function limpiarFormularios() {
        document.querySelectorAll('form').forEach(form => form.reset());
        if (window.RadiografiaService) RadiografiaService.limpiarEstado?.();
        if (window.TratamientoService) TratamientoService.limpiarTabla?.();
        generarNuevoCodigo();
        setFechaRegistroActual();
        
        if (AppState) {
            AppState.setPacienteSeleccionado(null);
        }
    }
    
    /* ========================================
       SECCIÓN 11: GUARDAR TODO (EDICIÓN) - VERSIÓN SIMPLE
       ======================================== */
    async function guardarTodo() {
        if (!AppState?.isEditando?.()) {
            AppUI?.mostrarNotificacion?.('No hay edición en curso', 'warning');
            return;
        }
        
        if (!validarCamposObligatorios()) {
            return;
        }
        
        AppUI?.mostrarSpinner?.(true);
        
        try {
            const paciente = obtenerDatosPaciente();
            if (!paciente.id) {
                AppUI?.mostrarNotificacion?.('Error: ID de paciente no encontrado', 'error');
                return;
            }
            
            console.log('💾 Guardando edición - ID:', paciente.id);
            
            const pacienteId = await window.DatabaseService.guardarPaciente(paciente);
            
            if (window.TratamientoService) {
                const tratamientos = TratamientoService.obtenerTratamientos();
                console.log('📊 Guardando tratamientos:', tratamientos.length);
                await window.DatabaseService.guardarTratamientos(pacienteId, tratamientos);
            }
            
            if (window.RadiografiaService) {
                const radiografias = RadiografiaService.getTemporales?.() || [];
                if (radiografias.length > 0) {
                    console.log('📸 Guardando radiografías:', radiografias.length);
                    await window.DatabaseService.guardarRadiografias(pacienteId, radiografias);
                }
            }
            
            AppUI?.mostrarNotificacion?.('Cambios guardados', 'success');
            
            // 🔥 LO ÚNICO QUE CAMBIA: Recargar las radiografías después de guardar
            if (window.RadiografiaService && paciente.id) {
                await RadiografiaService.cargarRadiografiasPaciente(paciente.id);
            }
            
            AppState?.setEditando?.(false);
            AppState?.setPacienteSeleccionado?.(null);
            ocultarEditIndicator();
            
            await cargarListaPacientes();
            limpiarFormularios();
            
        } catch (error) {
            console.error('Error guardando:', error);
            AppUI?.mostrarNotificacion?.('Error al guardar', 'error');
        } finally {
            AppUI?.mostrarSpinner?.(false);
        }
    }
    
    /* ========================================
       SECCIÓN 12: GUARDAR NUEVO PACIENTE - VERSIÓN SIMPLE
       ======================================== */
    async function guardarNuevoPaciente() {
        if (AppState?.isEditando?.()) {
            AppUI?.mostrarNotificacion?.('Edición en curso', 'warning');
            return;
        }
        
        if (!validarCamposObligatorios()) {
            return;
        }
        
        AppUI?.mostrarSpinner?.(true);
        
        try {
            const paciente = obtenerDatosPaciente();
            paciente.id = null;
            
            console.log('💾 Guardando NUEVO paciente');
            
            const pacienteId = await window.DatabaseService.guardarPaciente(paciente);
            
            console.log('✅ Nuevo paciente creado con ID:', pacienteId);
            
            if (window.TratamientoService) {
                const tratamientos = TratamientoService.obtenerTratamientos();
                if (tratamientos.length > 0) {
                    console.log('📊 Guardando tratamientos:', tratamientos.length);
                    await window.DatabaseService.guardarTratamientos(pacienteId, tratamientos);
                }
            }
            
            if (window.RadiografiaService) {
                const radiografias = RadiografiaService.getTemporales?.() || [];
                if (radiografias.length > 0) {
                    console.log('📸 Guardando radiografías:', radiografias.length);
                    await window.DatabaseService.guardarRadiografias(pacienteId, radiografias);
                }
            }
            
            AppUI?.mostrarNotificacion?.('Paciente guardado', 'success');
            
            AppState?.setPacienteSeleccionado?.(null);
            
            await cargarListaPacientes();
            limpiarFormularios();
            
        } catch (error) {
            console.error('Error guardando nuevo paciente:', error);
            AppUI?.mostrarNotificacion?.('Error al guardar: ' + error.message, 'error');
        } finally {
            AppUI?.mostrarSpinner?.(false);
        }
    }
    
    /* ========================================
       SECCIÓN 13: CANCELAR EDICIÓN
       ======================================== */
    function cancelarEdicion() {
        if (!AppState?.isEditando?.()) return;
        
        if (confirm('¿Cancelar edición?')) {
            AppState?.setEditando?.(false);
            AppState?.setPacienteSeleccionado?.(null);
            ocultarEditIndicator();
            limpiarFormularios();
            AppUI?.mostrarNotificacion?.('Edición cancelada', 'info');
        }
    }
    
    /* ========================================
       SECCIÓN 14: EDITAR PACIENTE
       ======================================== */
    async function editarPaciente(paciente) {
        if (!paciente) return;
        
        AppState?.setEditando?.(true);
        AppState?.setPacienteSeleccionado?.(paciente);
        mostrarEditIndicator(paciente);
        
        const tabButton = document.querySelector('.tab-button[data-target="form1-content"]');
        if (tabButton) tabButton.click();
        
        cargarDatosEnFormulario(paciente);
        
        if (window.TratamientoService && paciente.id) {
            try {
                const tratamientos = await window.DatabaseService.cargarTratamientos(paciente.id);
                if (tratamientos && tratamientos.length > 0) {
                    TratamientoService.cargarTratamientos(tratamientos);
                } else {
                    TratamientoService.limpiarTabla?.();
                }
            } catch (error) {
                console.error('Error cargando tratamientos:', error);
                TratamientoService.limpiarTabla?.();
            }
        }
        
        if (window.RadiografiaService && paciente.id) {
            RadiografiaService.limpiarEstado?.();
            await RadiografiaService.cargarRadiografiasPaciente?.(paciente.id);
        }
        
        AppUI?.mostrarNotificacion?.(`Editando: ${paciente.nombreCompleto}`, 'info');
    }
    
    /* ========================================
       SECCIÓN 15: ELIMINAR PACIENTE
       ======================================== */
    async function eliminarPaciente(id) {
        if (!id) return;
        
        if (confirm('¿Eliminar paciente? Esta acción no se puede deshacer.')) {
            AppUI?.mostrarSpinner?.(true);
            try {
                await window.DatabaseService.eliminarPaciente(id);
                await cargarListaPacientes();
                AppUI?.mostrarNotificacion?.('Paciente eliminado', 'success');
            } catch (error) {
                console.error('Error eliminando:', error);
                AppUI?.mostrarNotificacion?.('Error al eliminar', 'error');
            } finally {
                AppUI?.mostrarSpinner?.(false);
            }
        }
    }
    
    /* ========================================
       SECCIÓN 16: VER PACIENTE
       ======================================== */
    async function verPaciente(paciente) {
        console.log('👁️ verPaciente() llamado', paciente?.nombreCompleto);
        
        if (!paciente?.id) {
            AppUI?.mostrarNotificacion?.('Paciente inválido', 'error');
            return;
        }
        
        AppUI?.mostrarSpinner?.(true);
        
        try {
            const db = window.DatabaseService;
            if (!db) throw new Error('DatabaseService no disponible');
            
            const [radiografias, tratamientos] = await Promise.all([
                db.cargarRadiografias(paciente.id),
                db.cargarTratamientos(paciente.id)
            ]);
            
            console.log('📸 Radiografías cargadas:', radiografias?.length || 0);
            console.log('📊 Tratamientos cargados:', tratamientos?.length || 0);
            
            const pacienteActualizado = {
                id: paciente.id,
                codigo: paciente.codigo || '',
                fechaRegistro: paciente.fechaRegistro || '',
                primerNombre: paciente.primerNombre || '',
                segundoNombre: paciente.segundoNombre || '',
                apellidos: paciente.apellidos || '',
                nombreCompleto: paciente.nombreCompleto || '',
                edad: paciente.edad || 0,
                sexo: paciente.sexo || '',
                telefono: paciente.telefono || '',
                origen: paciente.origen || '',
                direccion: paciente.direccion || '',
                dpi: paciente.dpi || '',
                ocupacion: paciente.ocupacion || '',
                email: paciente.email || '',
                estadoCivil: paciente.estadoCivil || '',
                responsable: paciente.responsable || {},
                historiaMedica: paciente.historiaMedica || {},
                fecha: paciente.fecha || '',
                hora: paciente.hora || '',
                radiografias: radiografias || [],
                tratamientos: tratamientos || []
            };
            
            if (window.AppState) AppState.setPacienteSeleccionado(pacienteActualizado);
            if (window.AppUI) {
                if (AppUI.mostrarVistaPrevia) AppUI.mostrarVistaPrevia(pacienteActualizado);
                if (AppUI.actualizarSaldoSeleccionado) AppUI.actualizarSaldoSeleccionado();
            }
            
            AppUI?.mostrarNotificacion?.('Detalles cargados', 'success');
            
        } catch (error) {
            console.error('Error en verPaciente:', error);
            AppUI?.mostrarNotificacion?.('Error: ' + error.message, 'error');
        } finally {
            AppUI?.mostrarSpinner?.(false);
        }
    }
    
    /* ========================================
       SECCIÓN 17: NUEVO PACIENTE
       ======================================== */
    function nuevoPaciente() {
        console.log('➕ nuevoPaciente() llamado');
        
        if (AppState) {
            AppState.setPacienteSeleccionado(null);
            AppState.setEditando(false);
        }
        
        ocultarEditIndicator();
        limpiarFormularios();
        
        const tabButton = document.querySelector('.tab-button[data-target="form1-content"]');
        if (tabButton) tabButton.click();
        
        AppUI?.mostrarNotificacion?.('📋 Nuevo paciente', 'info');
    }
    
    /* ========================================
       SECCIÓN 18: API PÚBLICA
       ======================================== */
    return {
        init,
        generarNuevoCodigo,
        setFechaRegistroActual,
        validarCamposObligatorios,
        obtenerDatosPaciente,
        cargarDatosEnFormulario,
        cargarListaPacientes,
        guardarTodo,
        guardarNuevoPaciente,
        editarPaciente,
        eliminarPaciente,
        verPaciente,
        cancelarEdicion,
        limpiarFormularios,
        limpiarFormularioConfirmado,
        mostrarEditIndicator,
        ocultarEditIndicator,
        nuevoPaciente,
        initBotonesNuevoPaciente
    };
})();

window.PacienteService = PacienteService;
console.log('✅ PacienteService cargado y disponible');