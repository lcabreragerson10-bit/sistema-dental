// ============================================
// ARCHIVO 06: SERVICIO DE TRATAMIENTO DENTAL - COMPLETO CORREGIDO
// ============================================

const TratamientoService = (function() {
    let _tratamientos = [];
    
    /* ========================================
       SECCIÓN 1: INICIALIZACIÓN
       ======================================== */
    function init() {
        console.log('TratamientoService: Inicializando...');
        configurarEventos();
        limpiarTabla();
    }
    
    /* ========================================
       SECCIÓN 2: CONFIGURAR EVENTOS
       ======================================== */
    function configurarEventos() {
        const btnAgregar = document.getElementById('btnAgregarFila');
        const btnCalcular = document.getElementById('btnCalcularTotales');
        
        if (btnAgregar) {
            const nuevoBtn = btnAgregar.cloneNode(true);
            btnAgregar.parentNode.replaceChild(nuevoBtn, btnAgregar);
            nuevoBtn.addEventListener('click', agregarFila);
        }
        
        if (btnCalcular) {
            const nuevoBtn = btnCalcular.cloneNode(true);
            btnCalcular.parentNode.replaceChild(nuevoBtn, btnCalcular);
            nuevoBtn.addEventListener('click', calcularTodosLosSaldos);
        }
    }
    
    /* ========================================
       SECCIÓN 3: AGREGAR FILA
       ======================================== */
    function agregarFila() {
        const tbody = document.getElementById('tablaTratamientoBody');
        if (!tbody) return;
        
        const fechaActual = new Date().toISOString().split('T')[0];
        const filaId = 'fila_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        
        const tr = document.createElement('tr');
        tr.dataset.id = filaId;
        tr.innerHTML = `
            <td><input type="text" class="pieza-input" placeholder="Ej: 18, 27, 36" value=""></td>
            <td><input type="text" class="tratamiento-input" placeholder="Ej: Endodoncia, Corona" value=""></td>
            <td><input type="number" class="precio-input" step="0.01" min="0" value="0"></td>
            <td><input type="number" class="abono-input" step="0.01" min="0" value="0"></td>
            <td><input type="date" class="fecha-input" value="${fechaActual}"></td>
            <td class="saldo-cell">Q0.00</td>
            <td><button type="button" class="btn-eliminar-fila"><i class="fas fa-trash"></i></button></td>
        `;
        
        tbody.appendChild(tr);
        
        const precioInput = tr.querySelector('.precio-input');
        const abonoInput = tr.querySelector('.abono-input');
        const eliminarBtn = tr.querySelector('.btn-eliminar-fila');
        
        precioInput.addEventListener('input', () => calcularFila(precioInput));
        abonoInput.addEventListener('input', () => calcularFila(abonoInput));
        eliminarBtn.addEventListener('click', () => eliminarFila(eliminarBtn));
        
        _tratamientos.push({
            id: filaId,
            pieza: '',
            tratamiento: '',
            precio: 0,
            abono: 0,
            fecha: fechaActual,
            saldo: 0
        });
        
        calcularTotales();
    }
    
    /* ========================================
       SECCIÓN 4: CALCULAR FILA
       ======================================== */
    function calcularFila(element) {
        const row = element.closest('tr');
        if (!row) return;
        
        const precioInput = row.querySelector('.precio-input');
        const abonoInput = row.querySelector('.abono-input');
        const saldoCell = row.querySelector('.saldo-cell');
        
        const precio = parseFloat(precioInput.value) || 0;
        const abono = parseFloat(abonoInput.value) || 0;
        const saldo = Math.max(0, precio - abono);
        
        saldoCell.textContent = 'Q' + saldo.toFixed(2);
        saldoCell.style.color = saldo > 0 ? 'var(--danger)' : 'var(--success)';
        
        const filaId = row.dataset.id;
        const index = _tratamientos.findIndex(t => t.id === filaId);
        if (index !== -1) {
            _tratamientos[index].precio = precio;
            _tratamientos[index].abono = abono;
            _tratamientos[index].saldo = saldo;
            _tratamientos[index].pieza = row.querySelector('.pieza-input')?.value || '';
            _tratamientos[index].tratamiento = row.querySelector('.tratamiento-input')?.value || '';
            _tratamientos[index].fecha = row.querySelector('.fecha-input')?.value || '';
        }
        
        calcularTotales();
    }
    
    /* ========================================
       SECCIÓN 5: CALCULAR TODAS LAS FILAS
       ======================================== */
    function calcularTodosLosSaldos() {
        document.querySelectorAll('#tablaTratamientoBody tr').forEach(row => {
            const precioInput = row.querySelector('.precio-input');
            const abonoInput = row.querySelector('.abono-input');
            if (precioInput) calcularFila(precioInput);
            if (abonoInput) calcularFila(abonoInput);
        });
    }
    
    /* ========================================
       SECCIÓN 6: CALCULAR TOTALES
       ======================================== */
    function calcularTotales() {
        let totalPrecio = 0;
        let totalAbono = 0;
        
        document.querySelectorAll('#tablaTratamientoBody tr').forEach(row => {
            const precio = parseFloat(row.querySelector('.precio-input')?.value) || 0;
            const abono = parseFloat(row.querySelector('.abono-input')?.value) || 0;
            totalPrecio += precio;
            totalAbono += abono;
        });
        
        const totalSaldo = Math.max(0, totalPrecio - totalAbono);
        
        const totalPrecioEl = document.getElementById('totalPrecio');
        const totalAbonoEl = document.getElementById('totalAbono');
        const totalSaldoEl = document.getElementById('totalSaldo');
        
        if (totalPrecioEl) totalPrecioEl.textContent = 'Q' + totalPrecio.toFixed(2);
        if (totalAbonoEl) totalAbonoEl.textContent = 'Q' + totalAbono.toFixed(2);
        if (totalSaldoEl) totalSaldoEl.textContent = 'Q' + totalSaldo.toFixed(2);
        
        if (window.AppUI && AppUI.actualizarSaldoSeleccionado) {
            AppUI.actualizarSaldoSeleccionado();
        }
    }
    
    /* ========================================
       SECCIÓN 7: ELIMINAR FILA
       ======================================== */
    function eliminarFila(btn) {
        const row = btn.closest('tr');
        if (!row) return;
        
        if (confirm('¿Eliminar este tratamiento?')) {
            const filaId = row.dataset.id;
            _tratamientos = _tratamientos.filter(t => t.id !== filaId);
            row.remove();
            calcularTotales();
        }
    }
    
    /* ========================================
       SECCIÓN 8: OBTENER TRATAMIENTOS (SIN DUPLICADOS)
       ======================================== */
    function obtenerTratamientos() {
        const tratamientos = [];
        const seen = new Set();
        
        document.querySelectorAll('#tablaTratamientoBody tr').forEach(row => {
            const pieza = row.querySelector('.pieza-input')?.value || '';
            const tratamiento = row.querySelector('.tratamiento-input')?.value || '';
            const precio = parseFloat(row.querySelector('.precio-input')?.value) || 0;
            const abono = parseFloat(row.querySelector('.abono-input')?.value) || 0;
            const fecha = row.querySelector('.fecha-input')?.value || '';
            const saldo = Math.max(0, precio - abono);
            
            // Solo agregar si tiene datos significativos
            if (precio > 0 || tratamiento) {
                const key = `${pieza}|${tratamiento}|${precio}|${abono}|${fecha}`;
                if (!seen.has(key)) {
                    seen.add(key);
                    tratamientos.push({
                        pieza: pieza,
                        tratamiento: tratamiento,
                        precio: precio,
                        abono: abono,
                        fecha: fecha,
                        saldo: saldo
                    });
                }
            }
        });
        
        return tratamientos;
    }
    
    /* ========================================
       SECCIÓN 9: CARGAR TRATAMIENTOS (SIN DUPLICADOS)
       ======================================== */
    function cargarTratamientos(tratamientos) {
        const tbody = document.getElementById('tablaTratamientoBody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        _tratamientos = [];
        
        if (!tratamientos || tratamientos.length === 0) {
            agregarFila();
            return;
        }
        
        // Eliminar duplicados de la carga
        const tratamientosUnicos = [];
        const seen = new Set();
        
        tratamientos.forEach(t => {
            const key = `${t.pieza}|${t.tratamiento}|${t.precio}|${t.abono}|${t.fecha}`;
            if (!seen.has(key)) {
                seen.add(key);
                tratamientosUnicos.push(t);
            }
        });
        
        if (tratamientosUnicos.length !== tratamientos.length) {
            console.log(`🧹 Eliminados ${tratamientos.length - tratamientosUnicos.length} tratamientos duplicados`);
        }
        
        tratamientosUnicos.forEach(t => {
            const filaId = 'fila_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            const tr = document.createElement('tr');
            tr.dataset.id = filaId;
            
            const saldo = (t.precio || 0) - (t.abono || 0);
            
            tr.innerHTML = `
                <td><input type="text" class="pieza-input" value="${t.pieza || ''}"></td>
                <td><input type="text" class="tratamiento-input" value="${t.tratamiento || ''}"></td>
                <td><input type="number" class="precio-input" step="0.01" min="0" value="${t.precio || 0}"></td>
                <td><input type="number" class="abono-input" step="0.01" min="0" value="${t.abono || 0}"></td>
                <td><input type="date" class="fecha-input" value="${t.fecha || ''}"></td>
                <td class="saldo-cell">Q${saldo.toFixed(2)}</td>
                <td><button type="button" class="btn-eliminar-fila"><i class="fas fa-trash"></i></button></td>
            `;
            
            tbody.appendChild(tr);
            
            const precioInput = tr.querySelector('.precio-input');
            const abonoInput = tr.querySelector('.abono-input');
            const eliminarBtn = tr.querySelector('.btn-eliminar-fila');
            
            precioInput.addEventListener('input', () => calcularFila(precioInput));
            abonoInput.addEventListener('input', () => calcularFila(abonoInput));
            eliminarBtn.addEventListener('click', () => eliminarFila(eliminarBtn));
            
            _tratamientos.push({
                id: filaId,
                pieza: t.pieza || '',
                tratamiento: t.tratamiento || '',
                precio: t.precio || 0,
                abono: t.abono || 0,
                fecha: t.fecha || '',
                saldo: saldo
            });
        });
        
        calcularTotales();
    }
    
    /* ========================================
       SECCIÓN 10: VERIFICAR SI HAY TRATAMIENTOS
       ======================================== */
    function hayTratamientos() {
        const filas = document.querySelectorAll('#tablaTratamientoBody tr');
        if (filas.length === 0) return false;
        
        for (let fila of filas) {
            const pieza = fila.querySelector('.pieza-input')?.value;
            const tratamiento = fila.querySelector('.tratamiento-input')?.value;
            const precio = parseFloat(fila.querySelector('.precio-input')?.value) || 0;
            
            if (pieza || tratamiento || precio > 0) {
                return true;
            }
        }
        
        return false;
    }
    
    /* ========================================
       SECCIÓN 11: LIMPIAR TABLA
       ======================================== */
    function limpiarTabla() {
        const tbody = document.getElementById('tablaTratamientoBody');
        if (tbody) {
            tbody.innerHTML = '';
            _tratamientos = [];
            agregarFila();
        }
    }
    
    /* ========================================
       SECCIÓN 12: API PÚBLICA
       ======================================== */
    return {
        init,
        agregarFila,
        eliminarFila,
        calcularFila,
        calcularTodosLosSaldos,
        obtenerTratamientos,
        cargarTratamientos,
        hayTratamientos,
        limpiarTabla
    };
})();

window.TratamientoService = TratamientoService;
console.log('✅ TratamientoService cargado');