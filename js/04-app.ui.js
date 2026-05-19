// ============================================
// ARCHIVO 04: INTERFAZ DE USUARIO - COMPLETO CON TODAS LAS CORRECCIONES
// ============================================

const AppUI = (function() {
    let _pacienteMenuActual = null;
    
    function init() {
        console.log('🎨 UI: Inicializando interfaz...');
        initTheme();
        initTabs();
        initModales();
        initMenuPaciente();
        initVisorImagenes();
        console.log('✅ UI inicializada correctamente');
    }
    
    function initTheme() {
        const themeToggle = document.getElementById('themeToggle');
        if (!themeToggle) return;
        
        const temaGuardado = localStorage.getItem('tema_dental');
        if (temaGuardado === 'night') {
            themeToggle.checked = true;
            document.body.classList.add('night-mode');
        }
        
        themeToggle.addEventListener('change', function() {
            if (this.checked) {
                document.body.classList.add('night-mode');
                localStorage.setItem('tema_dental', 'night');
                console.log('🌙 Modo oscuro activado');
            } else {
                document.body.classList.remove('night-mode');
                localStorage.setItem('tema_dental', 'light');
                console.log('☀️ Modo claro activado');
            }
        });
    }
    
    function initTabs() {
        document.querySelectorAll('.tab-button').forEach(button => {
            button.addEventListener('click', function() {
                const targetId = this.dataset.target;
                
                document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
                document.querySelectorAll('.form-content').forEach(content => content.classList.remove('active'));
                
                this.classList.add('active');
                document.getElementById(targetId).classList.add('active');
                
                console.log('📑 Pestaña cambiada a:', targetId);
            });
        });
    }
    
    function initModales() {
        document.querySelectorAll('.close-modal, .close-menu').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.modal').forEach(modal => {
                    modal.classList.remove('active');
                });
            });
        });
        
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });
        
        console.log('✅ Modales configurados');
    }
    
    function initVisorImagenes() {
        if (!document.getElementById('visorImagenAmpliado')) {
            const visorHTML = `
                <div id="visorImagenAmpliado" class="modal-ampliado">
                    <div class="modal-ampliado-content">
                        <div class="modal-ampliado-header">
                            <h4><i class="fas fa-image"></i> <span id="visorTitulo">Visor de Imagen</span></h4>
                            <button class="close-ampliado">&times;</button>
                        </div>
                        <div class="modal-ampliado-body" id="visorBody">
                            <img id="visorImagen" class="ampliado-imagen" src="" alt="Imagen ampliada">
                        </div>
                        <div class="modal-ampliado-footer" id="visorFooter">
                            <p id="visorDescripcion"></p>
                        </div>
                        <div class="modal-ampliado-actions" id="visorAcciones">
                            <button class="btn-descargar" id="visorBtnDescargar">
                                <i class="fas fa-download"></i> Descargar
                            </button>
                            <button class="btn-eliminar-modal" id="visorBtnEliminar">
                                <i class="fas fa-trash"></i> Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', visorHTML);
            
            const visor = document.getElementById('visorImagenAmpliado');
            const closeBtn = visor.querySelector('.close-ampliado');
            
            closeBtn.addEventListener('click', () => {
                visor.classList.remove('active');
            });
            
            visor.addEventListener('click', (e) => {
                if (e.target === visor) {
                    visor.classList.remove('active');
                }
            });
            
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && visor.classList.contains('active')) {
                    visor.classList.remove('active');
                }
            });
            
            console.log('✅ Visor de imágenes inicializado');
        }
    }
    
    function mostrarVisorImagen(imagenUrl, titulo, descripcion = '', onEliminar = null) {
        const visor = document.getElementById('visorImagenAmpliado');
        if (!visor) return;
        
        document.getElementById('visorTitulo').textContent = titulo || 'Visor de Imagen';
        document.getElementById('visorImagen').src = imagenUrl;
        document.getElementById('visorDescripcion').textContent = descripcion || 'Sin descripción';
        
        const btnDescargar = document.getElementById('visorBtnDescargar');
        btnDescargar.onclick = () => {
            const link = document.createElement('a');
            link.href = imagenUrl;
            link.download = titulo || 'imagen';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        };
        
        const btnEliminar = document.getElementById('visorBtnEliminar');
        if (onEliminar) {
            btnEliminar.style.display = 'flex';
            btnEliminar.onclick = () => {
                if (confirm('¿Eliminar esta imagen?')) {
                    onEliminar();
                    visor.classList.remove('active');
                }
            };
        } else {
            btnEliminar.style.display = 'none';
        }
        
        visor.classList.add('active');
    }
    
    function initMenuPaciente() {
        console.log('🔘 Inicializando menú de paciente...');

        const menuEditar = document.getElementById('menuEditar');
        const menuVer = document.getElementById('menuVer');
        const menuWhatsApp = document.getElementById('menuWhatsApp');
        const menuPDF = document.getElementById('menuPDF');
        const menuCalendar = document.getElementById('menuCalendar');
        const menuEliminar = document.getElementById('menuEliminar');

        if (menuEditar) {
            menuEditar.addEventListener('click', (e) => {
                e.stopPropagation();
                if (_pacienteMenuActual) {
                    console.log('📝 Editando paciente:', _pacienteMenuActual.nombreCompleto);
                    PacienteService.editarPaciente(_pacienteMenuActual);
                    cerrarMenu();
                } else {
                    mostrarNotificacion('No hay paciente seleccionado', 'warning');
                }
            });
        }

        if (menuVer) {
            menuVer.addEventListener('click', (e) => {
                e.stopPropagation();
                if (_pacienteMenuActual) {
                    console.log('👁️ Visualizando paciente:', _pacienteMenuActual.nombreCompleto);
                    PacienteService.verPaciente(_pacienteMenuActual);
                    cerrarMenu();
                } else {
                    mostrarNotificacion('No hay paciente seleccionado', 'warning');
                }
            });
        }

        if (menuWhatsApp) {
            const newBtn = menuWhatsApp.cloneNode(true);
            menuWhatsApp.parentNode.replaceChild(newBtn, menuWhatsApp);

            newBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                if (_pacienteMenuActual) {
                    console.log('📱 Enviando WhatsApp para:', _pacienteMenuActual.nombreCompleto);

                    if (window.WhatsAppService) {
                        WhatsAppService.enviarRecordatorio(_pacienteMenuActual);
                    } else {
                        console.error('❌ WhatsAppService no disponible');
                        mostrarNotificacion('Servicio de WhatsApp no disponible', 'error');
                    }

                    cerrarMenu();
                } else {
                    mostrarNotificacion('Selecciona un paciente primero', 'warning');
                }
            });
        }

        if (menuPDF) {
            menuPDF.addEventListener('click', (e) => {
                e.stopPropagation();
                if (_pacienteMenuActual) {
                    console.log('📄 Generando PDF para:', _pacienteMenuActual.nombreCompleto);
                    
                    // Verificar si PDFService está disponible
                    if (window.PDFService) {
                        window.PDFService.exportarPDF(_pacienteMenuActual);
                    } else {
                        console.error('❌ PDFService no está disponible');
                        mostrarNotificacion('Error: Servicio PDF no disponible', 'error');
                    }
                    
                    cerrarMenu();
                } else {
                    mostrarNotificacion('No hay paciente seleccionado', 'warning');
                }
            });
        }

        if (menuCalendar) {
            menuCalendar.addEventListener('click', (e) => {
                e.stopPropagation();
                if (_pacienteMenuActual) {
                    console.log('📅 Google Calendar para:', _pacienteMenuActual.nombreCompleto);
                    CalendarService.agendarCita(_pacienteMenuActual);
                    cerrarMenu();
                } else {
                    mostrarNotificacion('No hay paciente seleccionado', 'warning');
                }
            });
        }

        if (menuEliminar) {
            menuEliminar.addEventListener('click', (e) => {
                e.stopPropagation();
                if (_pacienteMenuActual) {
                    console.log('🗑️ Eliminando paciente:', _pacienteMenuActual.nombreCompleto);
                    if (confirm(`¿Eliminar paciente ${_pacienteMenuActual.nombreCompleto}?`)) {
                        PacienteService.eliminarPaciente(_pacienteMenuActual.id);
                    }
                    cerrarMenu();
                } else {
                    mostrarNotificacion('No hay paciente seleccionado', 'warning');
                }
            });
        }

        console.log('✅ Menú de paciente inicializado correctamente');
    }
    
    function abrirMenuPaciente(paciente, event) {
        event.stopPropagation();
        _pacienteMenuActual = paciente;
        
        const menuNombre = document.getElementById('menuPacienteNombre');
        if (menuNombre) {
            menuNombre.textContent = paciente.nombreCompleto || 'Paciente';
        }
        
        const modal = document.getElementById('modalMenuPaciente');
        if (modal) {
            modal.classList.add('active');
            console.log('📋 Menú abierto para:', paciente.nombreCompleto);
        }
    }
    
    function cerrarMenu() {
        const modal = document.getElementById('modalMenuPaciente');
        if (modal) {
            modal.classList.remove('active');
        }
        _pacienteMenuActual = null;
    }
    
    function actualizarListaPacientes() {
        const container = document.getElementById('listaPacientesContainer');
        if (!container) return;
        
        const pacientes = AppState.getPacientes();
        
        if (!pacientes || pacientes.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users-slash"></i>
                    <p>No hay pacientes registrados</p>
                </div>
            `;
            actualizarEstadisticas();
            return;
        }
        
        container.innerHTML = pacientes.map(p => {
            const pacienteJson = JSON.stringify(p).replace(/"/g, '&quot;');
            
            return `
                <div class="paciente-item" data-id="${p.id}">
                    <div class="paciente-info">
                        <h4>${AppUtils.escapeHTML(p.nombreCompleto || '')}</h4>
                        <div class="paciente-detalle">
                            <span>${AppUtils.escapeHTML(p.codigo || '')}</span>
                            <span>•</span>
                            <span>${p.edad || '-'} años</span>
                        </div>
                    </div>
                    <button class="btn-menu-paciente" onclick="AppUI.abrirMenuPaciente(${pacienteJson}, event)">
                        <i class="fas fa-ellipsis-v"></i>
                    </button>
                </div>
            `;
        }).join('');
        
        document.querySelectorAll('.paciente-item').forEach(item => {
            item.addEventListener('click', async function(e) {
                if (e.target.closest('.btn-menu-paciente')) {
                    return;
                }
                
                document.querySelectorAll('.paciente-item').forEach(el => {
                    el.classList.remove('selected');
                });
                
                this.classList.add('selected');
                
                const pacienteId = this.dataset.id;
                const pacienteOriginal = pacientes.find(p => p.id == pacienteId);
                
                if (pacienteOriginal) {
                    try {
                        const tratamientos = await DatabaseService.cargarTratamientos(pacienteOriginal.id);
                        
                        const pacienteParaEstado = {
                            id: pacienteOriginal.id,
                            codigo: pacienteOriginal.codigo || '',
                            fechaRegistro: pacienteOriginal.fechaRegistro || '',
                            primerNombre: pacienteOriginal.primerNombre || '',
                            segundoNombre: pacienteOriginal.segundoNombre || '',
                            apellidos: pacienteOriginal.apellidos || '',
                            nombreCompleto: pacienteOriginal.nombreCompleto || '',
                            edad: pacienteOriginal.edad || 0,
                            sexo: pacienteOriginal.sexo || '',
                            telefono: pacienteOriginal.telefono || '',
                            origen: pacienteOriginal.origen || '',
                            direccion: pacienteOriginal.direccion || '',
                            dpi: pacienteOriginal.dpi || '',
                            ocupacion: pacienteOriginal.ocupacion || '',
                            email: pacienteOriginal.email || '',
                            estadoCivil: pacienteOriginal.estadoCivil || '',
                            responsable: pacienteOriginal.responsable || {},
                            historiaMedica: pacienteOriginal.historiaMedica || {},
                            fecha: pacienteOriginal.fecha || '',
                            hora: pacienteOriginal.hora || '',
                            tratamientos: tratamientos || []
                        };
                        
                        AppState.setPacienteSeleccionado(pacienteParaEstado);
                        actualizarSaldoSeleccionado();
                        console.log('👤 Paciente seleccionado:', pacienteOriginal.nombreCompleto);
                        console.log('📊 Tratamientos cargados:', tratamientos.length);
                    } catch (error) {
                        console.error('Error cargando tratamientos:', error);
                    }
                }
            });
        });
        
        const badge = document.getElementById('totalPacientesSidebar');
        if (badge) badge.textContent = pacientes.length;
        
        actualizarEstadisticas();
    }
    
    function actualizarEstadisticas() {
        const pacientes = AppState.getPacientes() || [];
        const hoy = new Date().toLocaleDateString('es-ES');
        
        const totalPacientes = pacientes.length;
        const totalEl = document.getElementById('statTotalPacientes');
        if (totalEl) totalEl.textContent = totalPacientes;
        
        const pacientesHoy = pacientes.filter(p => p.fecha === hoy).length;
        const hoyEl = document.getElementById('statPacientesHoy');
        if (hoyEl) hoyEl.textContent = pacientesHoy;
        
        if (pacientes.length > 0) {
            const ultimo = pacientes[0];
            const ultimoEl = document.getElementById('statUltimoPaciente');
            const horaEl = document.getElementById('statUltimaHora');
            
            if (ultimoEl) ultimoEl.textContent = ultimo.nombreCompleto || '-';
            if (horaEl) horaEl.textContent = ultimo.hora || '-';
        }
    }
    
    function actualizarSaldoSeleccionado() {
        const paciente = AppState.getPacienteSeleccionado();
        const selectedStatsDiv = document.getElementById('selectedPatientStats');
        const noPatientDiv = document.getElementById('noPatientSelected');
        
        console.log('🔄 actualizarSaldoSeleccionado() llamado');
        console.log('Paciente:', paciente?.nombreCompleto);
        
        if (!selectedStatsDiv || !noPatientDiv) return;
        
        if (!paciente) {
            selectedStatsDiv.style.display = 'none';
            noPatientDiv.style.display = 'block';
            return;
        }
        
        selectedStatsDiv.style.display = 'block';
        noPatientDiv.style.display = 'none';
        
        document.getElementById('selectedPatientName').textContent = 
            paciente.nombreCompleto || 'Sin nombre';
        document.getElementById('selectedPatientCode').textContent = 
            paciente.codigo || 'S/C';
        
        let totalPrecio = 0;
        let totalAbono = 0;
        
        const tratamientos = paciente.tratamientos || [];
        
        console.log('📊 Tratamientos para cálculo:', tratamientos.length);
        
        if (tratamientos.length > 0) {
            tratamientos.forEach((t, index) => {
                const precio = parseFloat(t.precio) || 0;
                const abono = parseFloat(t.abono) || 0;
                totalPrecio += precio;
                totalAbono += abono;
                
                console.log(`  ${index+1}. Precio:${precio} | Abono:${abono} | Saldo:${precio-abono}`);
            });
        }
        
        const saldoPendiente = totalPrecio - totalAbono;
        const porcentajePagado = totalPrecio > 0 ? (totalAbono / totalPrecio) * 100 : 0;
        
        console.log('💰 TOTAL Precio:', totalPrecio);
        console.log('💰 TOTAL Abono:', totalAbono);
        console.log('💰 SALDO:', saldoPendiente);
        console.log('📊 Porcentaje:', porcentajePagado.toFixed(1) + '%');
        
        const saldoEl = document.getElementById('selectedPatientSaldo');
        saldoEl.textContent = 'Q' + saldoPendiente.toFixed(2);
        saldoEl.className = saldoPendiente <= 0 ? 'saldo-value pagado' : 'saldo-value';
        
        document.getElementById('progressPercentage').textContent = 
            Math.round(porcentajePagado) + '%';
        document.getElementById('progressFill').style.width = porcentajePagado + '%';
        document.getElementById('paidAmount').textContent = 'Q' + totalAbono.toFixed(2);
        document.getElementById('totalAmount').textContent = 'Q' + totalPrecio.toFixed(2);
    }
    
    function mostrarNotificacion(mensaje, tipo = 'info') {
        const notificacion = document.createElement('div');
        notificacion.className = `notification ${tipo}`;
        
        const iconos = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        
        notificacion.innerHTML = `
            <i class="fas fa-${iconos[tipo] || 'info-circle'}"></i>
            <span>${mensaje}</span>
        `;
        
        document.body.appendChild(notificacion);
        
        setTimeout(() => {
            notificacion.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notificacion.remove(), 300);
        }, 3000);
    }
    
    function mostrarSpinner(mostrar) {
        const spinner = document.getElementById('global-spinner');
        if (spinner) {
            spinner.style.display = mostrar ? 'flex' : 'none';
        }
    }
    
    // ============================================
    // FUNCIÓN mostrarVistaPrevia - CORREGIDA CON TODOS LOS DATOS
    // ============================================
    function mostrarVistaPrevia(paciente) {
        const modalBody = document.getElementById('modalPacienteInfo');
        if (!modalBody) {
            console.error('No se encontró el modal de vista previa');
            return;
        }

        if (!paciente) {
            console.error('No hay paciente para mostrar');
            return;
        }

        console.log('👁️ Mostrando vista previa para:', paciente.nombreCompleto);

        const p = paciente;
        const escape = AppUtils.escapeHTML;
        const isNightMode = document.body.classList.contains('night-mode');

        // Colores adaptables al modo
        const colors = {
            primary: isNightMode ? '#4A8FFF' : '#2A9D8F',
            primaryDark: isNightMode ? '#2272FF' : '#1e7b6f',
            bgCard: isNightMode ? '#2D2D2D' : '#ffffff',
            bgSection: isNightMode ? '#1D1D1D' : '#f8fafc',
            text: isNightMode ? '#E8EFF5' : '#1e293b',
            textLight: isNightMode ? '#A0B8CC' : '#4a5568',
            border: isNightMode ? '#3A4C5E' : '#e2e8f0',
            success: '#27ae60',
            danger: '#e74c3c'
        };

        // ============================================
        // DATOS DE INFORMACIÓN ADICIONAL
        // ============================================
        const origen = p.origen || 'No especificado';
        const direccion = p.direccion || 'No especificada';
        const dpi = p.dpi || 'No especificado';
        const ocupacion = p.ocupacion ? 
            (p.ocupacion === 'estudiante' ? 'Estudiante' :
             p.ocupacion === 'empleado' ? 'Empleado' :
             p.ocupacion === 'independiente' ? 'Independiente' :
             p.ocupacion === 'jubilado' ? 'Jubilado' : p.ocupacion) 
            : 'No especificada';
        const email = p.email || 'No especificado';
        const estadoCivil = p.estadoCivil ? 
            (p.estadoCivil === 'soltero' ? 'Soltero/a' :
             p.estadoCivil === 'casado' ? 'Casado/a' :
             p.estadoCivil === 'divorciado' ? 'Divorciado/a' :
             p.estadoCivil === 'viudo' ? 'Viudo/a' :
             p.estadoCivil === 'union' ? 'Unión Libre' : p.estadoCivil)
            : 'No especificado';

        // ============================================
        // DATOS DE PERSONA RESPONSABLE
        // ============================================
        const responsable = p.responsable || {};
        const responsableNombre = responsable.nombre || 'No registrado';
        const responsableDpi = responsable.dpi || 'No registrado';
        const responsableSexo = responsable.sexo || 'No especificado';
        const responsableEdad = responsable.edad || 'No especificada';
        const responsableParentesco = responsable.parentesco ? 
            (responsable.parentesco === 'padre' ? 'Padre' :
             responsable.parentesco === 'madre' ? 'Madre' :
             responsable.parentesco === 'conyuge' ? 'Cónyuge' :
             responsable.parentesco === 'hijo' ? 'Hijo/a' :
             responsable.parentesco === 'hermano' ? 'Hermano/a' :
             responsable.parentesco === 'otro' ? 'Otro' : responsable.parentesco)
            : 'No especificado';
        const responsableTelefono = responsable.telefono || 'No registrado';

        // ============================================
        // CONDICIONES MÉDICAS
        // ============================================
        const condiciones = p.historiaMedica?.condiciones || [];
        const condicionesHtml = condiciones.length > 0 
            ? condiciones.map(c => `<span class="badge-condicion" style="background: ${colors.primary}; color: white; padding: 3px 10px; border-radius: 20px; font-size: 11px; display: inline-block; margin: 2px;">${escape(c)}</span>`).join(' ')
            : `<span style="color: ${colors.textLight};">Ninguna</span>`;

        // ============================================
        // TRATAMIENTOS
        // ============================================
        const tratamientosUnicos = [];
        const seen = new Set();
        
        (p.tratamientos || []).forEach(t => {
            const key = `${t.pieza}-${t.tratamiento}-${t.precio}-${t.abono}-${t.fecha}`;
            if (!seen.has(key)) {
                seen.add(key);
                tratamientosUnicos.push(t);
            }
        });

        const tratamientosHtml = tratamientosUnicos.map(t => {
            const saldo = (parseFloat(t.precio) || 0) - (parseFloat(t.abono) || 0);
            const saldoColor = saldo > 0 ? colors.danger : colors.success;
            
            return `
                <tr>
                    <td style="padding: 10px; text-align: left; border-bottom: 1px solid ${colors.border}; color: ${colors.text};">${escape(t.pieza) || '-'}</td>
                    <td style="padding: 10px; text-align: left; border-bottom: 1px solid ${colors.border}; color: ${colors.text};">${escape(t.tratamiento) || '-'}</td>
                    <td style="padding: 10px; text-align: right; border-bottom: 1px solid ${colors.border}; color: ${colors.text};">Q${(parseFloat(t.precio) || 0).toFixed(2)}</td>
                    <td style="padding: 10px; text-align: right; border-bottom: 1px solid ${colors.border}; color: ${colors.text};">Q${(parseFloat(t.abono) || 0).toFixed(2)}</td>
                    <td style="padding: 10px; text-align: center; border-bottom: 1px solid ${colors.border}; color: ${colors.text};">${escape(t.fecha) || '-'}</td>
                    <td style="padding: 10px; text-align: right; border-bottom: 1px solid ${colors.border}; color: ${saldoColor}; font-weight: 500;">
                        Q${saldo.toFixed(2)}
                    </td>
                </tr>
            `;
        }).join('') || `<tr><td colspan="6" style="padding: 20px; text-align: center; color: ${colors.textLight};">Sin tratamientos registrados</td></tr>`;
        
        const totalPrecio = tratamientosUnicos.reduce((sum, t) => sum + (parseFloat(t.precio) || 0), 0) || 0;
        const totalAbono = tratamientosUnicos.reduce((sum, t) => sum + (parseFloat(t.abono) || 0), 0) || 0;
        const totalSaldo = totalPrecio - totalAbono;
        const totalSaldoColor = totalSaldo > 0 ? colors.danger : colors.success;
        
        // ============================================
        // RADIOGRAFÍAS
        // ============================================
        const radiografiasHtml = (p.radiografias || []).map((r, index) => {
            const fotoId = r.id || `temp_${index}_${Date.now()}`;
            const fotoNombre = escape(r.nombre || 'Radiografía');
            const fotoUrl = r.dataUrl || r.data || '';
            const descripcion = escape(r.descripcion || 'Sin descripción');

            return `
                <div class="preview-foto-item" data-id="${fotoId}" data-url="${fotoUrl}" data-nombre="${fotoNombre}" data-descripcion="${descripcion}" style="position: relative; height: 120px; border-radius: 8px; overflow: hidden; border: 2px solid ${colors.border}; cursor: pointer; background: ${colors.bgCard};">
                    <img src="${fotoUrl}" alt="${fotoNombre}" loading="lazy" style="width: 100%; height: 100%; object-fit: cover;">
                    <div class="preview-foto-caption" style="position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(to top, rgba(0,0,0,0.7), transparent); color: white; padding: 8px 5px 5px; font-size: 10px; text-align: center;">
                        ${fotoNombre.substring(0, 15)}${fotoNombre.length > 15 ? '...' : ''}
                    </div>
                    <div class="preview-foto-actions" style="position: absolute; top: 5px; right: 5px; display: flex; gap: 5px;">
                        <button class="btn-foto-action btn-ver-foto" title="Ver ampliada" style="width: 28px; height: 28px; border: none; border-radius: 50%; background: ${colors.primary}; color: white; cursor: pointer;">
                            <i class="fas fa-search-plus"></i>
                        </button>
                        <button class="btn-foto-action btn-descargar-foto" title="Descargar" style="width: 28px; height: 28px; border: none; border-radius: 50%; background: #2ecc71; color: white; cursor: pointer;">
                            <i class="fas fa-download"></i>
                        </button>
                        <button class="btn-foto-action btn-eliminar-foto" title="Eliminar" style="width: 28px; height: 28px; border: none; border-radius: 50%; background: #e74c3c; color: white; cursor: pointer;">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('') || `<div class="empty-state" style="grid-column: 1/-1; text-align: center; padding: 40px; color: ${colors.textLight};"><i class="fas fa-x-ray" style="font-size: 48px; margin-bottom: 10px; color: ${colors.border};"></i><p>Sin radiografías</p></div>`;

        const pacienteJson = JSON.stringify(p).replace(/"/g, '&quot;');
        const tieneTelefono = p.telefono || p.responsable?.telefono;
        
        // ============================================
        // HTML COMPLETO DE LA VISTA PREVIA
        // ============================================
        modalBody.innerHTML = `
            <div class="preview-header" style="background: linear-gradient(135deg, ${colors.primary}, ${colors.primaryDark}); color: white; padding: 24px; border-radius: 8px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
                <h2 style="margin: 0;">${escape(p.nombreCompleto || '')}</h2>
                <span class="badge" style="background: rgba(255,255,255,0.2); padding: 8px 20px; border-radius: 30px; font-size: 14px;">${escape(p.codigo || '')}</span>
            </div>
            
            <div style="display: flex; justify-content: center; margin: 20px 0;">
                <button class="btn-whatsapp-preview" 
                        onclick="WhatsAppService.enviarRecordatorio(${pacienteJson})" 
                        ${!tieneTelefono ? 'disabled' : ''}
                        title="${tieneTelefono ? 'Enviar recordatorio por WhatsApp' : 'Paciente sin teléfono'}"
                        style="background: linear-gradient(135deg, #25D366, #128C7E); color: white; border: none; border-radius: 30px; padding: 12px 24px; font-size: 14px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 10px; ${!tieneTelefono ? 'opacity: 0.5; cursor: not-allowed;' : ''}">
                    <i class="fab fa-whatsapp"></i>
                    <span>${tieneTelefono ? 'Enviar Recordatorio WhatsApp' : 'Sin teléfono registrado'}</span>
                </button>
            </div>

            <!-- SECCIÓN: DATOS PERSONALES -->
            <div class="preview-section" style="background: ${colors.bgSection}; border: 1px solid ${colors.border}; border-radius: 8px; margin-bottom: 20px;">
                <div class="preview-section-title" style="background: ${isNightMode ? 'rgba(74, 143, 255, 0.15)' : 'rgba(42, 157, 143, 0.1)'}; padding: 12px 20px; border-bottom: 1px solid ${colors.border}; font-weight: 600; color: ${colors.primary};">DATOS PERSONALES</div>
                <div class="preview-content" style="padding: 20px;">
                    <div class="preview-grid" style="display: grid; grid-template-columns: repeat(2,1fr); gap: 15px;">
                        <div><strong style="color: ${colors.textLight};">Edad:</strong> <span style="color: ${colors.text};">${p.edad || '-'} años</span></div>
                        <div><strong style="color: ${colors.textLight};">Sexo:</strong> <span style="color: ${colors.text};">${escape(p.sexo || '-')}</span></div>
                        <div><strong style="color: ${colors.textLight};">Teléfono:</strong> <span style="color: ${colors.text};">${escape(p.telefono || '-')}</span></div>
                        <div><strong style="color: ${colors.textLight};">Fecha Registro:</strong> <span style="color: ${colors.text};">${escape(p.fecha || '')} ${escape(p.hora || '')}</span></div>
                    </div>
                </div>
            </div>

            <!-- SECCIÓN: INFORMACIÓN ADICIONAL (NUEVA) -->
            <div class="preview-section" style="background: ${colors.bgSection}; border: 1px solid ${colors.border}; border-radius: 8px; margin-bottom: 20px;">
                <div class="preview-section-title" style="background: ${isNightMode ? 'rgba(74, 143, 255, 0.15)' : 'rgba(42, 157, 143, 0.1)'}; padding: 12px 20px; border-bottom: 1px solid ${colors.border}; font-weight: 600; color: ${colors.primary};">INFORMACIÓN ADICIONAL</div>
                <div class="preview-content" style="padding: 20px;">
                    <div class="preview-grid" style="display: grid; grid-template-columns: repeat(2,1fr); gap: 15px;">
                        <div><strong style="color: ${colors.textLight};">Originario:</strong> <span style="color: ${colors.text};">${escape(origen)}</span></div>
                        <div><strong style="color: ${colors.textLight};">Dirección:</strong> <span style="color: ${colors.text};">${escape(direccion)}</span></div>
                        <div><strong style="color: ${colors.textLight};">DPI:</strong> <span style="color: ${colors.text};">${escape(dpi)}</span></div>
                        <div><strong style="color: ${colors.textLight};">Ocupación:</strong> <span style="color: ${colors.text};">${escape(ocupacion)}</span></div>
                        <div><strong style="color: ${colors.textLight};">Email:</strong> <span style="color: ${colors.text};">${escape(email)}</span></div>
                        <div><strong style="color: ${colors.textLight};">Estado Civil:</strong> <span style="color: ${colors.text};">${escape(estadoCivil)}</span></div>
                    </div>
                </div>
            </div>

            <!-- SECCIÓN: PERSONA RESPONSABLE (NUEVA) -->
            <div class="preview-section" style="background: ${colors.bgSection}; border: 1px solid ${colors.border}; border-radius: 8px; margin-bottom: 20px;">
                <div class="preview-section-title" style="background: ${isNightMode ? 'rgba(74, 143, 255, 0.15)' : 'rgba(42, 157, 143, 0.1)'}; padding: 12px 20px; border-bottom: 1px solid ${colors.border}; font-weight: 600; color: ${colors.primary};">PERSONA RESPONSABLE</div>
                <div class="preview-content" style="padding: 20px;">
                    <div class="preview-grid" style="display: grid; grid-template-columns: repeat(2,1fr); gap: 15px;">
                        <div><strong style="color: ${colors.textLight};">Nombre:</strong> <span style="color: ${colors.text};">${escape(responsableNombre)}</span></div>
                        <div><strong style="color: ${colors.textLight};">DPI:</strong> <span style="color: ${colors.text};">${escape(responsableDpi)}</span></div>
                        <div><strong style="color: ${colors.textLight};">Sexo:</strong> <span style="color: ${colors.text};">${escape(responsableSexo)}</span></div>
                        <div><strong style="color: ${colors.textLight};">Edad:</strong> <span style="color: ${colors.text};">${responsableEdad}</span></div>
                        <div><strong style="color: ${colors.textLight};">Parentesco:</strong> <span style="color: ${colors.text};">${escape(responsableParentesco)}</span></div>
                        <div><strong style="color: ${colors.textLight};">Teléfono:</strong> <span style="color: ${colors.text};">${escape(responsableTelefono)}</span></div>
                    </div>
                </div>
            </div>

            <!-- SECCIÓN: HISTORIA MÉDICA -->
            <div class="preview-section" style="background: ${colors.bgSection}; border: 1px solid ${colors.border}; border-radius: 8px; margin-bottom: 20px;">
                <div class="preview-section-title" style="background: ${isNightMode ? 'rgba(74, 143, 255, 0.15)' : 'rgba(42, 157, 143, 0.1)'}; padding: 12px 20px; border-bottom: 1px solid ${colors.border}; font-weight: 600; color: ${colors.primary};">HISTORIA MÉDICA</div>
                <div class="preview-content" style="padding: 20px;">
                    <div style="margin-bottom: 15px;">
                        <strong style="color: ${colors.textLight};">Medicamentos:</strong>
                        <p style="margin-top: 5px; color: ${colors.text};">${escape(p.historiaMedica?.medicamentos || 'Ninguno')}</p>
                    </div>
                    <div style="margin-bottom: 15px;">
                        <strong style="color: ${colors.textLight};">Condiciones:</strong>
                        <div style="margin-top: 5px;">${condicionesHtml}</div>
                    </div>
                    <div>
                        <strong style="color: ${colors.textLight};">Observaciones:</strong>
                        <p style="margin-top: 5px; color: ${colors.text};">${escape(p.historiaMedica?.observaciones || 'Ninguna')}</p>
                    </div>
                </div>
            </div>

            <!-- SECCIÓN: PLAN DE TRATAMIENTO -->
            <div class="preview-section" style="background: ${colors.bgSection}; border: 1px solid ${colors.border}; border-radius: 8px; margin-bottom: 20px;">
                <div class="preview-section-title" style="background: ${isNightMode ? 'rgba(74, 143, 255, 0.15)' : 'rgba(42, 157, 143, 0.1)'}; padding: 12px 20px; border-bottom: 1px solid ${colors.border}; font-weight: 600; color: ${colors.primary};">PLAN DE TRATAMIENTO</div>
                <div class="preview-content" style="padding: 20px;">
                    <div style="overflow-x: auto;">
                        <table style="width:100%; border-collapse: collapse; min-width: 600px;">
                            <thead>
                                <tr style="background: ${colors.primary}; color: white;">
                                    <th style="padding: 12px; text-align: left; width: 10%;">Pieza</th>
                                    <th style="padding: 12px; text-align: left; width: 25%;">Tratamiento</th>
                                    <th style="padding: 12px; text-align: right; width: 15%;">Precio (Q)</th>
                                    <th style="padding: 12px; text-align: right; width: 15%;">Abono (Q)</th>
                                    <th style="padding: 12px; text-align: center; width: 15%;">Fecha</th>
                                    <th style="padding: 12px; text-align: right; width: 20%;">Saldo (Q)</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${tratamientosHtml}
                            </tbody>
                            <tfoot>
                                <tr style="background: ${isNightMode ? '#1D1D1D' : '#f1f5f9'}; font-weight: bold; border-top: 2px solid ${colors.primary};">
                                    <td colspan="2" style="padding: 12px; text-align: right; color: ${colors.text};">TOTALES:</td>
                                    <td style="padding: 12px; text-align: right; color: ${colors.primary};">Q${totalPrecio.toFixed(2)}</td>
                                    <td style="padding: 12px; text-align: right; color: ${colors.primary};">Q${totalAbono.toFixed(2)}</td>
                                    <td style="padding: 12px; text-align: center;"></td>
                                    <td style="padding: 12px; text-align: right; color: ${totalSaldoColor};">
                                        Q${totalSaldo.toFixed(2)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>

            <!-- SECCIÓN: RADIOGRAFÍAS -->
            <div class="preview-section" style="background: ${colors.bgSection}; border: 1px solid ${colors.border}; border-radius: 8px; margin-bottom: 20px;">
                <div class="preview-section-title" style="background: ${isNightMode ? 'rgba(74, 143, 255, 0.15)' : 'rgba(42, 157, 143, 0.1)'}; padding: 12px 20px; border-bottom: 1px solid ${colors.border}; font-weight: 600; color: ${colors.primary};">RADIOGRAFÍAS (${p.radiografias?.length || 0})</div>
                <div class="preview-content" style="padding: 20px;">
                    <div class="preview-fotos-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 15px;">
                        ${radiografiasHtml}
                    </div>
                </div>
            </div>
        `;

        // Agregar eventos a los botones de las imágenes
        setTimeout(() => {
            document.querySelectorAll('.preview-foto-item').forEach(item => {
                const url = item.dataset.url;
                const nombre = item.dataset.nombre;
                const descripcion = item.dataset.descripcion;
                const fotoId = item.dataset.id;
                const pacienteId = p.id;

                item.addEventListener('click', function(e) {
                    if (!e.target.closest('button')) {
                        mostrarVisorImagen(url, nombre, descripcion, function() {
                            if (window.RadiografiaService) {
                                RadiografiaService.eliminarDesdeVistaPrevia(fotoId, pacienteId);
                                setTimeout(() => {
                                    const pacienteActualizado = AppState.getPacienteSeleccionado();
                                    if (pacienteActualizado) {
                                        mostrarVistaPrevia(pacienteActualizado);
                                    }
                                }, 500);
                            }
                        });
                    }
                });

                const verBtn = item.querySelector('.btn-ver-foto');
                if (verBtn) {
                    verBtn.addEventListener('click', function(e) {
                        e.stopPropagation();
                        mostrarVisorImagen(url, nombre, descripcion, function() {
                            if (window.RadiografiaService) {
                                RadiografiaService.eliminarDesdeVistaPrevia(fotoId, pacienteId);
                                setTimeout(() => {
                                    const pacienteActualizado = AppState.getPacienteSeleccionado();
                                    if (pacienteActualizado) {
                                        mostrarVistaPrevia(pacienteActualizado);
                                    }
                                }, 500);
                            }
                        });
                    });
                }

                const descargarBtn = item.querySelector('.btn-descargar-foto');
                if (descargarBtn) {
                    descargarBtn.addEventListener('click', function(e) {
                        e.stopPropagation();
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = nombre;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                    });
                }

                const eliminarBtn = item.querySelector('.btn-eliminar-foto');
                if (eliminarBtn) {
                    eliminarBtn.addEventListener('click', function(e) {
                        e.stopPropagation();
                        if (confirm('¿Eliminar esta imagen?')) {
                            if (window.RadiografiaService) {
                                RadiografiaService.eliminarDesdeVistaPrevia(fotoId, pacienteId);
                                setTimeout(() => {
                                    const pacienteActualizado = AppState.getPacienteSeleccionado();
                                    if (pacienteActualizado) {
                                        mostrarVistaPrevia(pacienteActualizado);
                                    }
                                }, 500);
                            }
                        }
                    });
                }
            });
        }, 100);

        const modal = document.getElementById('modalVistaPrevia');
        modal.classList.add('active');
        console.log('✅ Vista previa mostrada con todos los datos');
    }
    
    function buscarPaciente() {
        const busqueda = document.getElementById('buscarpaciente')?.value.toLowerCase().trim() || '';
        const items = document.querySelectorAll('.paciente-item');
        let contador = 0;
        
        items.forEach(item => {
            const texto = item.textContent.toLowerCase();
            const coincide = texto.includes(busqueda);
            item.style.display = coincide ? 'flex' : 'none';
            if (coincide) contador++;
        });
        
        const container = document.getElementById('listaPacientesContainer');
        let noResultsMsg = document.querySelector('.no-results-message');
        
        if (contador === 0 && busqueda.length > 0) {
            if (!noResultsMsg) {
                noResultsMsg = document.createElement('div');
                noResultsMsg.className = 'no-results-message';
                noResultsMsg.innerHTML = `
                    <i class="fas fa-search"></i>
                    <p>No se encontraron pacientes para "${busqueda}"</p>
                `;
                container.appendChild(noResultsMsg);
            }
        } else if (noResultsMsg) {
            noResultsMsg.remove();
        }
    }
    
    function limpiarFormularios() {
        document.querySelectorAll('form').forEach(form => form.reset());
        
        if (window.RadiografiaService) {
            RadiografiaService.limpiarEstado?.();
        }
        
        if (window.TratamientoService) {
            TratamientoService.limpiarTabla?.();
        }
        
        console.log('🧹 Formularios limpiados');
    }
    
    return {
        init,
        initTheme,
        initTabs,
        initModales,
        initMenuPaciente,
        abrirMenuPaciente,
        cerrarMenu,
        actualizarListaPacientes,
        actualizarEstadisticas,
        actualizarSaldoSeleccionado,
        mostrarNotificacion,
        mostrarSpinner,
        mostrarVistaPrevia,
        mostrarVisorImagen,
        buscarPaciente,
        limpiarFormularios
    };
})();

window.AppUI = AppUI;
console.log('✅ AppUI cargado correctamente');