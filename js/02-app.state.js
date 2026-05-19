// ============================================
// ARCHIVO 02: ESTADO GLOBAL DE LA APLICACIÓN
// ============================================
// UBICACIÓN: js/02-app.state.js
// PROPÓSITO: Mantener el estado de la aplicación
// ============================================

const AppState = (function() {
    /* ========================================
       SECCIÓN 1: VARIABLES PRIVADAS
       ======================================== */
    let _pacientes = [];               // Lista de todos los pacientes
    let _pacienteSeleccionado = null;   // Paciente actualmente seleccionado
    let _editandoPaciente = false;      // Modo edición activo?
    
    /* ========================================
       SECCIÓN 2: GETTERS Y SETTERS DE PACIENTES
       ======================================== */
    
    // 2.1: Obtener todos los pacientes
    function getPacientes() {
        return _pacientes;
    }
    
    // 2.2: Establecer la lista completa de pacientes
    function setPacientes(pacientes) {
        _pacientes = pacientes || [];
    }
    
    // 2.3: Agregar un nuevo paciente al inicio
    function addPaciente(paciente) {
        if (paciente) {
            _pacientes.unshift(paciente);
        }
    }
    
    // 2.4: Actualizar un paciente existente por ID
    function updatePaciente(id, datosActualizados) {
        const index = _pacientes.findIndex(p => p && p.id === id);
        if (index !== -1) {
            _pacientes[index] = { ..._pacientes[index], ...datosActualizados };
            return true;
        }
        return false;
    }
    
    // 2.5: Eliminar un paciente por ID
    function removePaciente(id) {
        _pacientes = _pacientes.filter(p => p && p.id !== id);
        if (_pacienteSeleccionado && _pacienteSeleccionado.id === id) {
            _pacienteSeleccionado = null;
        }
    }
    
    /* ========================================
       SECCIÓN 3: PACIENTE SELECCIONADO
       ======================================== */
    
    // 3.1: Obtener el paciente seleccionado
    function getPacienteSeleccionado() {
        return _pacienteSeleccionado;
    }
    
    // 3.2: Establecer el paciente seleccionado
    function setPacienteSeleccionado(paciente) {
        _pacienteSeleccionado = paciente;
    }
    
    /* ========================================
       SECCIÓN 4: MODO EDICIÓN
       ======================================== */
    
    // 4.1: Verificar si estamos en modo edición
    function isEditando() {
        return _editandoPaciente;
    }
    
    // 4.2: Activar/desactivar modo edición
    function setEditando(valor) {
        _editandoPaciente = valor === true;
    }
    
    /* ========================================
       SECCIÓN 5: LIMPIAR ESTADO
       ======================================== */
    function limpiarEstado() {
        _pacienteSeleccionado = null;
        _editandoPaciente = false;
    }
    
    /* ========================================
       SECCIÓN 6: API PÚBLICA
       ======================================== */
    return {
        getPacientes,
        setPacientes,
        addPaciente,
        updatePaciente,
        removePaciente,
        getPacienteSeleccionado,
        setPacienteSeleccionado,
        isEditando,
        setEditando,
        limpiarEstado
    };
})();

// ============================================
// SECCIÓN 7: EXPORTAR GLOBALMENTE
// ============================================
window.AppState = AppState;