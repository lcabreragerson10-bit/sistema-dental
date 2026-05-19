// ============================================
// ARCHIVO 07: RADIOGRAFIA SERVICE - VERSIÓN COMPLETA CORREGIDA
// ============================================

console.log('📁 Cargando 07-app.radiografia.js...');

const RadiografiaService = (function() {
    console.log('✅ Creando RadiografiaService...');
    
    let _radiografiasTemporales = [];
    let _pacienteIdActual = null;
    let _descripcionPendiente = '';
    let _callbackConfirmacion = null;
    
    function init() {
        console.log('📸 RadiografiaService.init()');
        configurarUploadArea();
        configurarDescripcionEventos();
        configurarModalConfirmacion();
    }
    
    function configurarModalConfirmacion() {
        const btnConfirmar = document.getElementById('btnConfirmarAccion');
        const btnCancelar = document.getElementById('btnCancelarAccion');
        
        if (btnConfirmar) {
            btnConfirmar.addEventListener('click', function() {
                if (_callbackConfirmacion) {
                    _callbackConfirmacion();
                    _callbackConfirmacion = null;
                }
                document.getElementById('modalConfirmar').classList.remove('active');
            });
        }
        
        if (btnCancelar) {
            btnCancelar.addEventListener('click', function() {
                _callbackConfirmacion = null;
                document.getElementById('modalConfirmar').classList.remove('active');
            });
        }
    }
    
    function mostrarConfirmacion(mensaje, callback) {
        const modal = document.getElementById('modalConfirmar');
        const mensajeEl = document.getElementById('confirmarMensaje');
        
        if (modal && mensajeEl) {
            mensajeEl.textContent = mensaje;
            _callbackConfirmacion = callback;
            modal.classList.add('active');
        }
    }
    
    function configurarDescripcionEventos() {
        const descripcionInput = document.getElementById('descripcionRadiografia');
        if (descripcionInput) {
            descripcionInput.addEventListener('input', function() {
                _descripcionPendiente = this.value;
                console.log('📝 Descripción actualizada:', _descripcionPendiente);
            });
        }
    }
    
    function configurarUploadArea() {
        console.log('📸 Configurando upload area...');
        
        const uploadArea = document.getElementById('radiografiaUploadArea');
        const fileInput = document.getElementById('radiografiaFileInput');
        const btnSeleccionar = document.getElementById('btnSeleccionarRadiografias');
        const btnEliminarTodas = document.getElementById('btnEliminarTodasRadiografias');
        
        if (!uploadArea || !fileInput) {
            console.error('❌ No se encontraron elementos de upload');
            return;
        }
        
        // Drag & drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = 'var(--primary)';
            uploadArea.style.backgroundColor = 'rgba(74, 139, 223, 0.05)';
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.style.borderColor = '';
            uploadArea.style.backgroundColor = '';
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '';
            uploadArea.style.backgroundColor = '';
            
            // Capturar descripción antes de procesar
            const descripcionInput = document.getElementById('descripcionRadiografia');
            if (descripcionInput) {
                _descripcionPendiente = descripcionInput.value;
                console.log('📝 Descripción capturada (drop):', _descripcionPendiente);
            }
            
            procesarArchivos(e.dataTransfer.files);
        });
        
        // Click en el área
        uploadArea.addEventListener('click', () => {
            // Capturar descripción antes de abrir el selector
            const descripcionInput = document.getElementById('descripcionRadiografia');
            if (descripcionInput) {
                _descripcionPendiente = descripcionInput.value;
                console.log('📝 Descripción capturada (click):', _descripcionPendiente);
            }
            
            fileInput.click();
        });
        
        // Cambio en file input
        fileInput.addEventListener('change', (e) => {
            procesarArchivos(e.target.files);
        });
        
        // Botón seleccionar
        if (btnSeleccionar) {
            btnSeleccionar.addEventListener('click', () => {
                // Capturar descripción antes de abrir el selector
                const descripcionInput = document.getElementById('descripcionRadiografia');
                if (descripcionInput) {
                    _descripcionPendiente = descripcionInput.value;
                    console.log('📝 Descripción capturada (btn):', _descripcionPendiente);
                }
                
                fileInput.click();
            });
        }
        
        // Botón eliminar todas
        if (btnEliminarTodas) {
            btnEliminarTodas.addEventListener('click', () => {
                if (_radiografiasTemporales.length === 0) {
                    AppUI?.mostrarNotificacion?.('No hay radiografías', 'warning');
                    return;
                }
                mostrarConfirmacion('¿Eliminar todas las radiografías?', function() {
                    _radiografiasTemporales = [];
                    actualizarGaleria();
                    AppUI?.mostrarNotificacion?.('Todas eliminadas', 'success');
                });
            });
        }
        
        console.log('✅ Upload area configurado');
    }
    
    function procesarArchivos(files) {
        if (!files || files.length === 0) return;
        
        console.log('📸 Procesando', files.length, 'archivos');
        
        // Usar la descripción pendiente o la del textarea
        const descripcionInput = document.getElementById('descripcionRadiografia');
        const descripcion = _descripcionPendiente || (descripcionInput ? descripcionInput.value : 'Sin descripción');
        
        console.log('📝 Descripción a aplicar:', descripcion);
        
        let procesadas = 0;
        let exitosas = 0;
        
        Array.from(files).forEach(file => {
            // Validar tipo
            if (!file.type.startsWith('image/')) {
                AppUI?.mostrarNotificacion?.(`${file.name}: No es imagen`, 'error');
                procesadas++;
                return;
            }
            
            // Validar tamaño (20MB max)
            if (file.size > 20 * 1024 * 1024) {
                AppUI?.mostrarNotificacion?.(`${file.name}: Máximo 20MB`, 'error');
                procesadas++;
                return;
            }
            
            const reader = new FileReader();
            reader.onload = (e) => {
                const nuevaRadiografia = {
                    id: Date.now() + Math.random() + Math.random(),
                    nombre: file.name,
                    tipo: file.type,
                    tamaño: (file.size / 1024).toFixed(1) + ' KB',
                    fecha: new Date().toLocaleString('es-ES'),
                    descripcion: descripcion,
                    dataUrl: e.target.result,
                    data: e.target.result
                };
                
                _radiografiasTemporales.push(nuevaRadiografia);
                exitosas++;
                procesadas++;
                console.log('✅ Imagen agregada:', file.name, '| Descripción:', descripcion);
                console.log('📸 Total temporal:', _radiografiasTemporales.length);
                
                if (procesadas === files.length) {
                    actualizarGaleria();
                    AppUI?.mostrarNotificacion?.(`${exitosas} imagen(es) cargada(s)`, 'success');
                    
                    // Limpiar descripción después de procesar
                    _descripcionPendiente = '';
                    if (descripcionInput) {
                        descripcionInput.value = '';
                    }
                }
            };
            
            reader.onerror = () => {
                AppUI?.mostrarNotificacion?.(`Error al leer ${file.name}`, 'error');
                procesadas++;
            };
            
            reader.readAsDataURL(file);
        });
        
        // Limpiar input
        document.getElementById('radiografiaFileInput').value = '';
    }
    
    function actualizarGaleria() {
        const gallery = document.getElementById('radiografiasGalleryGrid');
        if (!gallery) {
            console.error('❌ No se encontró el elemento gallery');
            return;
        }
        
        console.log('📸 Actualizando galería con', _radiografiasTemporales.length, 'imágenes');
        
        if (_radiografiasTemporales.length === 0) {
            gallery.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-x-ray"></i>
                    <p>No hay radiografías</p>
                </div>
            `;
            return;
        }
        
        gallery.innerHTML = '';
        
        _radiografiasTemporales.forEach(rad => {
            const item = document.createElement('div');
            item.className = 'radiografia-item';
            item.dataset.id = rad.id;
            
            // Mostrar descripción si existe
            const tieneDescripcion = rad.descripcion && rad.descripcion !== 'Sin descripción';
            const descripcionMostrar = tieneDescripcion 
                ? rad.descripcion.substring(0, 25) + (rad.descripcion.length > 25 ? '...' : '')
                : 'Sin descripción';
            
            item.innerHTML = `
                <div class="radiografia-preview">
                    <img src="${rad.dataUrl}" alt="${rad.nombre}" loading="lazy" 
                         style="width:100%; height:100px; object-fit:cover; border-radius: 8px 8px 0 0;">
                    <div class="radiografia-overlay">
                        <i class="fas fa-search-plus"></i>
                    </div>
                    <button class="btn-eliminar-radiografia" data-id="${rad.id}" title="Eliminar">
                        <i class="fas fa-times"></i>
                    </button>
                    <button class="btn-descargar-radiografia" data-id="${rad.id}" title="Descargar">
                        <i class="fas fa-download"></i>
                    </button>
                </div>
                <div class="radiografia-info">
                    <div class="radiografia-nombre" title="${rad.nombre}">
                        ${rad.nombre.substring(0, 20)}${rad.nombre.length > 20 ? '...' : ''}
                    </div>
                    <small class="radiografia-desc" title="${rad.descripcion}" style="color: ${tieneDescripcion ? 'var(--primary)' : '#999'};">
                        📝 ${descripcionMostrar}
                    </small>
                </div>
            `;
            
            // Botón eliminar
            item.querySelector('.btn-eliminar-radiografia').addEventListener('click', (e) => {
                e.stopPropagation();
                e.preventDefault();
                const id = parseFloat(e.currentTarget.dataset.id);
                eliminarRadiografia(id);
            });
            
            // Botón descargar
            item.querySelector('.btn-descargar-radiografia').addEventListener('click', (e) => {
                e.stopPropagation();
                e.preventDefault();
                const id = parseFloat(e.currentTarget.dataset.id);
                const rad = _radiografiasTemporales.find(r => r.id === id);
                if (rad) {
                    descargarRadiografia(rad.nombre, rad.dataUrl);
                }
            });
            
            // Click para ver ampliada
            item.addEventListener('click', (e) => {
                if (!e.target.closest('button')) {
                    mostrarRadiografiaAmpliada(rad);
                }
            });
            
            gallery.appendChild(item);
        });
        
        console.log('✅ Galería actualizada con', _radiografiasTemporales.length, 'imágenes');
    }
    
    function mostrarRadiografiaAmpliada(radiografia) {
        if (!radiografia || !radiografia.dataUrl) return;
        
        if (AppUI?.mostrarVisorImagen) {
            AppUI.mostrarVisorImagen(
                radiografia.dataUrl, 
                radiografia.nombre, 
                radiografia.descripcion,
                () => eliminarRadiografia(radiografia.id)
            );
            return;
        }
        
        window.open(radiografia.dataUrl, '_blank');
    }
    
    function descargarRadiografia(nombre, dataUrl) {
        try {
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = nombre;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            AppUI?.mostrarNotificacion?.(`Descargando: ${nombre}`, 'success');
        } catch (error) {
            console.error('Error al descargar:', error);
            AppUI?.mostrarNotificacion?.('Error al descargar', 'error');
        }
    }
    
    function eliminarRadiografia(id) {
        mostrarConfirmacion('¿Eliminar esta radiografía?', function() {
            _radiografiasTemporales = _radiografiasTemporales.filter(r => r.id !== id);
            actualizarGaleria();
            AppUI?.mostrarNotificacion?.('Radiografía eliminada', 'success');
        });
    }
    
    function getTemporales() {
        console.log('📸 getTemporales() devuelve:', _radiografiasTemporales.length);
        return _radiografiasTemporales;
    }
    
    function limpiarEstado() {
        console.log('🧹 Limpiando estado de radiografías');
        _radiografiasTemporales = [];
        _pacienteIdActual = null;
        _descripcionPendiente = '';
        actualizarGaleria();
    }
    
    async function cargarRadiografiasPaciente(pacienteId) {
        if (!pacienteId) return;
        
        console.log('📸 Cargando radiografías para paciente:', pacienteId);
        
        try {
            if (window.DatabaseService) {
                const radiografias = await DatabaseService.cargarRadiografias(pacienteId);
                console.log('📸 Radiografías cargadas desde BD:', radiografias?.length || 0);
                
                _radiografiasTemporales = (radiografias || []).map(r => ({
                    id: r.id,
                    nombre: r.nombre,
                    tipo: r.tipo,
                    tamaño: r.tamaño,
                    descripcion: r.descripcion || 'Sin descripción',
                    fecha: r.fecha,
                    dataUrl: r.dataUrl || r.data,
                    data: r.data
                }));
                
                _pacienteIdActual = pacienteId;
                actualizarGaleria();
                console.log('✅ Radiografías cargadas en servicio:', _radiografiasTemporales.length);
            }
        } catch (error) {
            console.error('Error cargando radiografías:', error);
        }
    }
    
    async function eliminarDesdeVistaPrevia(id, pacienteId) {
        mostrarConfirmacion('¿Eliminar esta radiografía?', async function() {
            try {
                if (window.electronAPI) {
                    await window.electronAPI.dbRun('DELETE FROM radiografias WHERE id = ?', [id]);
                }
                
                _radiografiasTemporales = _radiografiasTemporales.filter(r => r.id != id);
                actualizarGaleria();
                
                const modalVistaPrevia = document.getElementById('modalVistaPrevia');
                if (modalVistaPrevia?.classList.contains('active')) {
                    const paciente = AppState.getPacienteSeleccionado();
                    if (paciente) {
                        const radiografias = await DatabaseService.cargarRadiografias(paciente.id);
                        paciente.radiografias = radiografias;
                        AppUI.mostrarVistaPrevia(paciente);
                    }
                }
                
                AppUI?.mostrarNotificacion?.('Radiografía eliminada', 'success');
            } catch (error) {
                console.error('Error eliminando radiografía:', error);
                AppUI?.mostrarNotificacion?.('Error al eliminar', 'error');
            }
        });
    }
    
    async function recargarDelPacienteActual() {
        if (_pacienteIdActual) {
            console.log('🔄 Recargando radiografías del paciente actual');
            await cargarRadiografiasPaciente(_pacienteIdActual);
        }
    }
    
    return {
        init,
        getTemporales,
        limpiarEstado,
        cargarRadiografiasPaciente,
        procesarArchivos,
        actualizarGaleria,
        eliminarDesdeVistaPrevia,
        eliminarRadiografia,
        descargarRadiografia,
        recargarDelPacienteActual
    };
})();

window.RadiografiaService = RadiografiaService;
console.log('✅ RadiografiaService cargado con métodos:', Object.keys(RadiografiaService));