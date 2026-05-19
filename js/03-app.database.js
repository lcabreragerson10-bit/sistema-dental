// ============================================
// ARCHIVO 03: BASE DE DATOS - VERSIÓN DEFINITIVA CORREGIDA
// ============================================

console.log('📁 Cargando 03-app.database.js...');

const DatabaseService = (function() {
    console.log('✅ Creando DatabaseService...');
    
    const isElectron = typeof window.electronAPI !== 'undefined' && window.electronAPI !== null;
    
    console.log('📀 Modo:', isElectron ? 'ELECTRON' : 'WEB');
    
    /* ========================================
       PACIENTES
       ======================================== */
    async function cargarPacientes() {
        console.log('📋 cargarPacientes() llamado');
        try {
            if (isElectron) {
                const rows = await window.electronAPI.dbQuery(`
                    SELECT p.*, 
                           hm.medicamentos, hm.condiciones, hm.observaciones
                    FROM pacientes p
                    LEFT JOIN historias_medicas hm ON p.id = hm.paciente_id
                    ORDER BY p.fecha_registro DESC
                `, []);
                
                console.log('📊 Filas recibidas:', rows?.length || 0);
                
                if (!rows || rows.length === 0) return [];
                
                return rows.map(row => ({
                    id: row.id,
                    codigo: row.codigo || '',
                    fechaRegistro: row.fecha_registro || '',
                    primerNombre: row.primer_nombre || '',
                    segundoNombre: row.segundo_nombre || '',
                    apellidos: row.apellidos || '',
                    nombreCompleto: `${row.primer_nombre || ''} ${row.segundo_nombre || ''} ${row.apellidos || ''}`.trim(),
                    edad: row.edad || 0,
                    sexo: row.sexo || '',
                    telefono: row.telefono || '',
                    origen: row.origen || '',
                    direccion: row.direccion || '',
                    dpi: row.dpi || '',
                    ocupacion: row.ocupacion || '',
                    email: row.email || '',
                    estadoCivil: row.estado_civil || '',
                    responsable: {
                        nombre: row.responsable_nombre || '',
                        dpi: row.responsable_dpi || '',
                        sexo: row.responsable_sexo || '',
                        edad: row.responsable_edad || null,
                        parentesco: row.responsable_parentesco || '',
                        telefono: row.responsable_telefono || ''
                    },
                    historiaMedica: {
                        medicamentos: row.medicamentos || '',
                        condiciones: row.condiciones ? JSON.parse(row.condiciones) : [],
                        observaciones: row.observaciones || ''
                    },
                    fecha: row.fecha || '',
                    hora: row.hora || ''
                }));
            } else {
                const pacientes = localStorage.getItem('pacientes_dental');
                return pacientes ? JSON.parse(pacientes) : [];
            }
        } catch (error) {
            console.error('❌ Error cargando pacientes:', error);
            return [];
        }
    }
    
    async function guardarPaciente(paciente) {
        try {
            if (isElectron) {
                if (paciente.id) {
                    // ACTUALIZAR PACIENTE
                    await window.electronAPI.dbRun(`
                        UPDATE pacientes SET
                            codigo = ?, fecha_registro = ?, primer_nombre = ?, segundo_nombre = ?,
                            apellidos = ?, edad = ?, sexo = ?, telefono = ?, origen = ?, direccion = ?,
                            dpi = ?, ocupacion = ?, email = ?, estado_civil = ?, responsable_nombre = ?,
                            responsable_dpi = ?, responsable_sexo = ?, responsable_edad = ?,
                            responsable_parentesco = ?, responsable_telefono = ?, fecha = ?, hora = ?
                        WHERE id = ?
                    `, [
                        paciente.codigo || '', 
                        paciente.fechaRegistro || '', 
                        paciente.primerNombre || '', 
                        paciente.segundoNombre || '',
                        paciente.apellidos || '', 
                        paciente.edad || 0, 
                        paciente.sexo || '', 
                        paciente.telefono || '', 
                        paciente.origen || '', 
                        paciente.direccion || '',
                        paciente.dpi || '', 
                        paciente.ocupacion || '', 
                        paciente.email || '', 
                        paciente.estadoCivil || '',
                        paciente.responsable?.nombre || '', 
                        paciente.responsable?.dpi || '', 
                        paciente.responsable?.sexo || '', 
                        paciente.responsable?.edad || null,
                        paciente.responsable?.parentesco || '', 
                        paciente.responsable?.telefono || '',
                        paciente.fecha || '', 
                        paciente.hora || '', 
                        paciente.id
                    ]);
                    
                    // ACTUALIZAR HISTORIA MÉDICA
                    await window.electronAPI.dbRun(`
                        INSERT OR REPLACE INTO historias_medicas 
                        (paciente_id, medicamentos, condiciones, observaciones)
                        VALUES (?, ?, ?, ?)
                    `, [
                        paciente.id,
                        paciente.historiaMedica?.medicamentos || '',
                        JSON.stringify(paciente.historiaMedica?.condiciones || []),
                        paciente.historiaMedica?.observaciones || ''
                    ]);
                    
                    return paciente.id;
                } else {
                    // INSERTAR NUEVO PACIENTE
                    const result = await window.electronAPI.dbRun(`
                        INSERT INTO pacientes (
                            codigo, fecha_registro, primer_nombre, segundo_nombre,
                            apellidos, edad, sexo, telefono, origen, direccion,
                            dpi, ocupacion, email, estado_civil, responsable_nombre,
                            responsable_dpi, responsable_sexo, responsable_edad,
                            responsable_parentesco, responsable_telefono, fecha, hora
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    `, [
                        paciente.codigo || '', 
                        paciente.fechaRegistro || '', 
                        paciente.primerNombre || '', 
                        paciente.segundoNombre || '',
                        paciente.apellidos || '', 
                        paciente.edad || 0, 
                        paciente.sexo || '', 
                        paciente.telefono || '', 
                        paciente.origen || '', 
                        paciente.direccion || '',
                        paciente.dpi || '', 
                        paciente.ocupacion || '', 
                        paciente.email || '', 
                        paciente.estadoCivil || '',
                        paciente.responsable?.nombre || '', 
                        paciente.responsable?.dpi || '', 
                        paciente.responsable?.sexo || '', 
                        paciente.responsable?.edad || null,
                        paciente.responsable?.parentesco || '', 
                        paciente.responsable?.telefono || '',
                        paciente.fecha || '', 
                        paciente.hora || ''
                    ]);
                    
                    // INSERTAR HISTORIA MÉDICA
                    if (paciente.historiaMedica) {
                        await window.electronAPI.dbRun(`
                            INSERT INTO historias_medicas (paciente_id, medicamentos, condiciones, observaciones)
                            VALUES (?, ?, ?, ?)
                        `, [
                            result.lastID,
                            paciente.historiaMedica.medicamentos || '',
                            JSON.stringify(paciente.historiaMedica.condiciones || []),
                            paciente.historiaMedica.observaciones || ''
                        ]);
                    }
                    
                    return result.lastID;
                }
            }
        } catch (error) {
            console.error('Error guardando:', error);
            throw error;
        }
    }
    
    async function eliminarPaciente(id) {
        try {
            if (isElectron) {
                await window.electronAPI.dbRun('DELETE FROM pacientes WHERE id = ?', [id]);
            }
            return true;
        } catch (error) {
            console.error('Error eliminando:', error);
            throw error;
        }
    }
    
    /* ========================================
       TRATAMIENTOS
       ======================================== */
    async function cargarTratamientos(pacienteId) {
        if (!pacienteId) return [];
        try {
            if (isElectron) {
                const tratamientos = await window.electronAPI.dbQuery(
                    'SELECT * FROM tratamientos WHERE paciente_id = ? ORDER BY id',
                    [pacienteId]
                );
                return tratamientos || [];
            }
            return [];
        } catch (error) {
            console.error('Error cargando tratamientos:', error);
            return [];
        }
    }
    
    async function guardarTratamientos(pacienteId, tratamientos) {
        if (!pacienteId) return;
        try {
            if (isElectron) {
                await window.electronAPI.dbRun('DELETE FROM tratamientos WHERE paciente_id = ?', [pacienteId]);
                
                for (const t of tratamientos) {
                    if (t.tratamiento || t.pieza || t.precio > 0) {
                        await window.electronAPI.dbRun(`
                            INSERT INTO tratamientos (paciente_id, pieza, tratamiento, precio, abono, fecha, saldo)
                            VALUES (?, ?, ?, ?, ?, ?, ?)
                        `, [
                            pacienteId, 
                            t.pieza || '', 
                            t.tratamiento || '', 
                            t.precio || 0, 
                            t.abono || 0, 
                            t.fecha || '', 
                            (t.precio || 0) - (t.abono || 0)
                        ]);
                    }
                }
            }
        } catch (error) {
            console.error('Error guardando tratamientos:', error);
        }
    }
    
    /* ========================================
       RADIOGRAFÍAS - VERSIÓN CORREGIDA
       ======================================== */
    async function cargarRadiografias(pacienteId) {
        if (!pacienteId) return [];
        try {
            if (isElectron) {
                const rows = await window.electronAPI.dbQuery(
                    'SELECT * FROM radiografias WHERE paciente_id = ? ORDER BY fecha DESC',
                    [pacienteId]
                );
                console.log('📸 Radiografías cargadas desde BD:', rows?.length || 0);
                return rows.map(r => ({
                    id: r.id,
                    nombre: r.nombre,
                    tipo: r.tipo,
                    tamaño: r.tamaño,
                    descripcion: r.descripcion,
                    fecha: r.fecha,
                    dataUrl: r.data,
                    data: r.data
                }));
            }
            return [];
        } catch (error) {
            console.error('Error cargando radiografías:', error);
            return [];
        }
    }
    
    async function guardarRadiografias(pacienteId, radiografias) {
        if (!pacienteId) return;
        console.log('📸 Guardando radiografías:', radiografias?.length || 0);
        
        try {
            if (isElectron) {
                // Primero, obtener las radiografías existentes
                const existentes = await window.electronAPI.dbQuery(
                    'SELECT nombre FROM radiografias WHERE paciente_id = ?',
                    [pacienteId]
                );
                
                const nombresExistentes = new Set(existentes.map(r => r.nombre));
                let guardadas = 0;
                
                for (const r of radiografias) {
                    // Solo guardar si no existe
                    if (!nombresExistentes.has(r.nombre)) {
                        await window.electronAPI.dbRun(`
                            INSERT INTO radiografias (paciente_id, nombre, tipo, tamaño, descripcion, data, fecha)
                            VALUES (?, ?, ?, ?, ?, ?, ?)
                        `, [
                            pacienteId, 
                            r.nombre || '', 
                            r.tipo || '', 
                            r.tamaño || '', 
                            r.descripcion || 'Sin descripción', 
                            r.dataUrl || r.data || '', 
                            r.fecha || new Date().toLocaleString('es-ES')
                        ]);
                        guardadas++;
                        console.log('✅ Radiografía guardada:', r.nombre);
                    } else {
                        console.log('⚠️ Radiografía ya existe:', r.nombre);
                    }
                }
                
                console.log(`📸 ${guardadas} radiografías guardadas, ${radiografias.length - guardadas} existentes`);
            }
        } catch (error) {
            console.error('Error guardando radiografías:', error);
        }
    }
    
    /* ========================================
       API PÚBLICA
       ======================================== */
    return {
        cargarPacientes,
        guardarPaciente,
        eliminarPaciente,
        cargarTratamientos,
        guardarTratamientos,
        cargarRadiografias,
        guardarRadiografias
    };
})();

window.DatabaseService = DatabaseService;
console.log('✅ DatabaseService cargado y disponible');