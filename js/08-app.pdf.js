// ============================================
// ARCHIVO 08: SERVICIO DE PDF - VERSIÓN CON DISEÑO EXACTO
// ============================================

const PDFService = (function() {
    
    async function exportarPDF(paciente) {
        if (!paciente) {
            if (window.AppUI) AppUI.mostrarNotificacion('Seleccione un paciente primero', 'warning');
            return;
        }
        
        if (window.AppUI) AppUI.mostrarSpinner(true);
        
        try {
            const radiografias = paciente.radiografias || await DatabaseService.cargarRadiografias(paciente.id);
            const tratamientos = paciente.tratamientos || await DatabaseService.cargarTratamientos(paciente.id);
            
            let datosPaciente = paciente;
            if (!paciente.origen || !paciente.direccion) {
                const pacientes = await DatabaseService.cargarPacientes();
                datosPaciente = pacientes.find(p => p.id === paciente.id) || paciente;
            }
            
            datosPaciente.radiografias = radiografias;
            datosPaciente.tratamientos = tratamientos;
            
            const contenido = generarPDF_DiseñoExacto(datosPaciente);
            
            const isElectron = typeof window.electronAPI !== 'undefined' && window.electronAPI !== null;
            
            if (isElectron && window.electronAPI?.savePDF) {
                const fileName = (datosPaciente.nombreCompleto || 'paciente').replace(/[<>:"/\\|?*]/g, '_');
                const code = (datosPaciente.codigo || 'sin-codigo').replace(/[^a-zA-Z0-9]/g, '_');
                
                const filePath = await window.electronAPI.savePDF(contenido, fileName, code);
                
                if (filePath) {
                    const nombreArchivo = filePath.split('\\').pop().split('/').pop();
                    if (window.AppUI) AppUI.mostrarNotificacion(' PDF guardado: ' + nombreArchivo, 'success');
                } else {
                    if (window.AppUI) AppUI.mostrarNotificacion(' Operación cancelada', 'info');
                }
            }
        } catch (error) {
            console.error(' Error:', error);
            if (window.AppUI) AppUI.mostrarNotificacion(' Error al exportar PDF', 'error');
        } finally {
            if (window.AppUI) AppUI.mostrarSpinner(false);
        }
    }
    
    function generarPDF_DiseñoExacto(p) {
        
        const clean = (text) => {
            if (!text && text !== 0) return '';
            return String(text).trim();
        };
        
        let texto = '';
        const LINEA = '________________________________________________________________________________';
        const ESPACIO = ' '.repeat(5); // Espacio entre columnas
        
        // ========================================
        // ANCHOS DE COLUMNA
        // ========================================
        const COL1 = 35; // Primera columna (etiqueta + valor)
        const COL2 = 35; // Segunda columna
        
        // ========================================
        // ENCABEZADO
        // ========================================
        texto += '\n';
        let nombre = 'NOMBRE: ' + (clean(p.nombreCompleto) || 'Sin nombre');
        let codigo = 'CÓDIGO PACIENTE: ' + (clean(p.codigo) || 'S/C');
        texto += nombre.padEnd(COL1) + ESPACIO + codigo + '\n';
        texto += LINEA + '\n\n\n';
        
        // ========================================
        // DATOS PERSONALES
        // ========================================
        texto += '[DATOS PERSONALES]\n';
        
        let edad = 'EDAD: ' + (clean(p.edad) || '-') + ' años';
        let sexo = 'SEXO: ' + (clean(p.sexo) || '-');
        texto += edad.padEnd(COL1) + ESPACIO + sexo.padEnd(COL2) + '\n';
        
        let telefono = 'TELÉFONO: ' + (clean(p.telefono) || '-');
        let fecha = 'FECHA REGISTRO: ' + (clean(p.fecha) || '') + ' ' + (clean(p.hora) || '');
        texto += telefono.padEnd(COL1) + ESPACIO + fecha.padEnd(COL2) + '\n';
        texto += LINEA + '\n\n\n';
        
        // ========================================
        // INFORMACIÓN ADICIONAL
        // ========================================
        texto += '[INFORMACIÓN ADICIONAL]\n';
        
        let origen = 'ORIGINARIO: ' + (clean(p.origen) || 'No especificado');
        let direccion = 'DIRECCIÓN: ' + (clean(p.direccion) || 'No especificada');
        texto += origen.padEnd(COL1) + ESPACIO + direccion.padEnd(COL2) + '\n';
        
        let dpi = 'DPI: ' + (clean(p.dpi) || 'No especificado');
        let ocupacion = 'OCUPACIÓN: ' + (clean(p.ocupacion) || 'No especificada');
        texto += dpi.padEnd(COL1) + ESPACIO + ocupacion.padEnd(COL2) + '\n';
        
        let email = 'EMAIL: ' + (clean(p.email) || 'No especificado');
        let estadoCivil = 'ESTADO CIVIL: ' + (clean(p.estadoCivil) || 'No especificado');
        texto += email.padEnd(COL1) + ESPACIO + estadoCivil.padEnd(COL2) + '\n';
        texto += LINEA + '\n\n\n';
        
        // ========================================
        // PERSONA RESPONSABLE
        // ========================================
        const r = p.responsable || {};
        texto += '[PERSONA RESPONSABLE]\n';
        
        let nombreR = 'NOMBRE: ' + (clean(r.nombre) || 'No registrado');
        let dpiR = 'DPI: ' + (clean(r.dpi) || 'No registrado');
        texto += nombreR.padEnd(COL1) + ESPACIO + dpiR.padEnd(COL2) + '\n';
        
        let sexoR = 'SEXO: ' + (clean(r.sexo) || 'No especificado');
        let edadR = 'EDAD: ' + (clean(r.edad) || '?') + ' años';
        texto += sexoR.padEnd(COL1) + ESPACIO + edadR.padEnd(COL2) + '\n';
        
        let parentesco = 'PARENTESCO: ' + (clean(r.parentesco) || 'No especificado');
        let telefonoR = 'TELÉFONO: ' + (clean(r.telefono) || 'No registrado');
        texto += parentesco.padEnd(COL1) + ESPACIO + telefonoR.padEnd(COL2) + '\n';
        texto += LINEA + '\n\n\n';
        
        // ========================================
        // HISTORIA MÉDICA
        // ========================================
        texto += '[HISTORIA MÉDICA]\n';
        texto += 'Medicamentos: ' + (clean(p.historiaMedica?.medicamentos) || 'Ninguno') + '\n';
        texto += '\n';  // Espacio adicional después de medicamentos (opcional)
            
        const condiciones = p.historiaMedica?.condiciones || [];
        texto += 'Condiciones: ' + (condiciones.length > 0 ? condiciones.join(', ') : 'Ninguna') + '\n';
        texto += '\n';  // Espacio después de condiciones (opcional)
            
        texto += 'Observaciones: ' + (clean(p.historiaMedica?.observaciones) || 'Ninguna') + '\n';
            
        texto += LINEA + '\n\n\n';
        
        // ========================================
        // PLAN DE TRATAMIENTO - VERSIÓN CORREGIDA CON ENCABEZADOS
        // ========================================
        texto += '[PLAN DE TRATAMIENTO]\n';

        const tratamientos = p.tratamientos || [];
        if (tratamientos.length > 0) {
            // ENCABEZADOS DE LA TABLA - ESTO ES LO QUE FALTABA
            texto += '+----------+------------+-------------+-------------+-------------+-------------+\n';
            texto += '| Pieza    | Tratamiento| Precio      | Abono       | Fecha       | Saldo       |\n';
            texto += '+----------+------------+-------------+-------------+-------------+-------------+\n';

            // FILAS DE DATOS
            tratamientos.forEach(t => {
                let pieza = (t.pieza || '-').padEnd(8);
                let trata = (t.tratamiento || '-').padEnd(10);
                let precio = 'Q' + (parseFloat(t.precio) || 0).toFixed(2);
                let abono = 'Q' + (parseFloat(t.abono) || 0).toFixed(2);
                let fecha = (t.fecha || '-').padEnd(10);
                let saldo = 'Q' + ((parseFloat(t.precio) || 0) - (parseFloat(t.abono) || 0)).toFixed(2);

                texto += '| ' + pieza + ' | ' + trata + ' | ' + precio.padStart(9) + '   | ' + abono.padStart(9) + '   | ' + fecha + '  | ' + saldo.padStart(9) + '   |\n';
            });

            // LÍNEA SEPARADORA ANTES DE TOTALES
            texto += '+----------+------------+-------------+-------------+-------------+-------------+\n';

            // TOTALES
            const totalPrecio = tratamientos.reduce((sum, t) => sum + (parseFloat(t.precio) || 0), 0).toFixed(2);
            const totalAbono = tratamientos.reduce((sum, t) => sum + (parseFloat(t.abono) || 0), 0).toFixed(2);
            const totalSaldo = (parseFloat(totalPrecio) - parseFloat(totalAbono)).toFixed(2);

            texto += '| TOTALES:              | Q' + totalPrecio.padStart(7) + '    | Q' + totalAbono.padStart(7) + '    |             | **Q' + totalSaldo.padStart(6) + '** |\n';
            texto += '+-----------------------+-------------+-------------+-------------+-------------+\n';
        } else {
            texto += 'No hay tratamientos registrados\n';
        }
        texto += '\n'.repeat(15);
        
        // ========================================
        // LONGITUD DE LIMA Y LIMA MAESTRA
        // ========================================
        let longitud = 'Longitud de lima: _______________';
        let lima = 'Lima maestra: _______________';
        texto += longitud.padEnd(COL1) + ESPACIO + lima.padEnd(COL2) + '\n\n';
        texto += '\n'.repeat(20);
        
        // ========================================
        // FIRMAS
        // ========================================
        texto += 'FIRMA DEL PACIENTE:________________________________________\n';
        texto += '\n'.repeat(20);
        texto += 'FIRMA DEL MEDICO TRATANTE:________________________________________\n';
        texto += '\n'.repeat(30);
        
        // ========================================
        // FOOTER
        // ========================================
        texto += 'Registro: ' + (clean(p.fecha) || '') + ' ' + (clean(p.hora) || '') + '\n';
        texto += 'Emisión: ' + new Date().toLocaleDateString('es-ES') + '\n';
        texto += 'Sistema Dental v1.0\n';
        
        return texto;
    }
    
    return {
        exportarPDF: exportarPDF,
        generarPDF_DiseñoExacto: generarPDF_DiseñoExacto
    };
    
})();

window.PDFService = PDFService;
console.log('✅ PDFService cargado con diseño exacto');