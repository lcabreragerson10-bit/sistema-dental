// ============================================
// main.js - PROCESO PRINCIPAL DE ELECTRON (VERSIÓN FINAL CORREGIDA)
// ============================================

const { app, BrowserWindow, ipcMain, dialog, Menu, shell, clipboard } = require('electron');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const PDFDocument = require('pdfkit');

// ============================================
// SECCIÓN 1: VARIABLES GLOBALES
// ============================================
let mainWindow;
let db;

// ============================================
// SECCIÓN 2: RUTAS DEL SISTEMA
// ============================================
const IS_DEV = !app.isPackaged;
const USER_DATA_PATH = app.getPath('userData');
const DB_PATH = path.join(USER_DATA_PATH, 'database', 'sistema_dental.db');
const BACKUP_PATH = path.join(USER_DATA_PATH, 'backups');

// ============================================
// SECCIÓN 3: INICIALIZAR BASE DE DATOS
// ============================================
async function inicializarBaseDatos() {
    try {
        const dbDir = path.dirname(DB_PATH);
        if (!fs.existsSync(dbDir)) {
            fs.mkdirSync(dbDir, { recursive: true });
            console.log('📁 Carpeta database creada:', dbDir);
        }

        if (!fs.existsSync(BACKUP_PATH)) {
            fs.mkdirSync(BACKUP_PATH, { recursive: true });
            console.log('📁 Carpeta backups creada:', BACKUP_PATH);
        }

        return new Promise((resolve, reject) => {
            db = new sqlite3.Database(DB_PATH, async (err) => {
                if (err) {
                    console.error('❌ Error conectando a SQLite:', err);
                    reject(err);
                    return;
                }
                
                console.log('✅ Conectado a SQLite en:', DB_PATH);
                
                try {
                    await crearTablas();
                    await verificarIntegridad();
                    resolve();
                } catch (error) {
                    reject(error);
                }
            });
        });
    } catch (error) {
        console.error('❌ Error inicializando DB:', error);
        throw error;
    }
}

// ============================================
// SECCIÓN 4: CREAR TABLAS
// ============================================
function crearTablas() {
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            db.run(`
                CREATE TABLE IF NOT EXISTS pacientes (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    codigo TEXT UNIQUE,
                    fecha_registro TEXT,
                    primer_nombre TEXT,
                    segundo_nombre TEXT,
                    apellidos TEXT,
                    edad INTEGER,
                    sexo TEXT,
                    telefono TEXT,
                    origen TEXT,
                    direccion TEXT,
                    dpi TEXT,
                    ocupacion TEXT,
                    email TEXT,
                    estado_civil TEXT,
                    responsable_nombre TEXT,
                    responsable_dpi TEXT,
                    responsable_sexo TEXT,
                    responsable_edad INTEGER,
                    responsable_parentesco TEXT,
                    responsable_telefono TEXT,
                    fecha TEXT,
                    hora TEXT
                )
            `);

            db.run(`
                CREATE TABLE IF NOT EXISTS historias_medicas (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    paciente_id INTEGER UNIQUE,
                    medicamentos TEXT,
                    condiciones TEXT,
                    observaciones TEXT,
                    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
                )
            `);

            db.run(`
                CREATE TABLE IF NOT EXISTS tratamientos (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    paciente_id INTEGER,
                    pieza TEXT,
                    tratamiento TEXT,
                    precio REAL,
                    abono REAL,
                    fecha TEXT,
                    saldo REAL,
                    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
                )
            `);

            db.run(`
                CREATE TABLE IF NOT EXISTS radiografias (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    paciente_id INTEGER,
                    nombre TEXT,
                    tipo TEXT,
                    tamaño TEXT,
                    descripcion TEXT,
                    data TEXT,
                    fecha TEXT,
                    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
                )
            `, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    });
}

// ============================================
// SECCIÓN 5: VERIFICAR INTEGRIDAD
// ============================================
function verificarIntegridad() {
    return new Promise((resolve, reject) => {
        db.get("PRAGMA integrity_check", (err, result) => {
            if (err) {
                console.error('❌ Error en integridad de DB:', err);
                dialog.showErrorBox('Error de Base de Datos', 
                    'Se detectó un problema con la base de datos. Se recomienda hacer un backup inmediato.');
                reject(err);
            } else {
                console.log('✅ Integridad de DB verificada:', result);
                resolve(result);
            }
        });
    });
}

// ============================================
// SECCIÓN 6: FUNCIONES DE RESET DEL SISTEMA
// ============================================
async function resetearSistema() {
    const respuesta = await dialog.showMessageBox(mainWindow, {
        type: 'warning',
        buttons: ['Sí, resetear', 'No, cancelar'],
        defaultId: 1,
        title: '⚠️ RESETEAR SISTEMA',
        message: '¿Estás seguro de que quieres resetear el sistema?',
        detail: 'Esta acción ELIMINARÁ TODOS los datos:\n\n• Pacientes\n• Historias médicas\n• Tratamientos\n• Radiografías\n\nSe creará un backup automático antes de continuar.'
    });

    if (respuesta.response === 1) return;

    try {
        // Crear backup automático
        const backupFile = path.join(BACKUP_PATH, `reset_backup_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.db`);
        fs.copyFileSync(DB_PATH, backupFile);

        // Eliminar todas las tablas
        await new Promise((resolve, reject) => {
            db.serialize(() => {
                db.run("DROP TABLE IF EXISTS radiografias");
                db.run("DROP TABLE IF EXISTS tratamientos");
                db.run("DROP TABLE IF EXISTS historias_medicas");
                db.run("DROP TABLE IF EXISTS pacientes", (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
        });

        // Recrear tablas
        await crearTablas();

        await dialog.showMessageBox(mainWindow, {
            type: 'info',
            buttons: ['OK'],
            title: 'Sistema reseteado',
            message: 'El sistema ha sido reseteado correctamente',
            detail: `Backup guardado en:\n${backupFile}`
        });

        // Recargar la ventana
        mainWindow.reload();

    } catch (error) {
        console.error('Error reseteando sistema:', error);
        dialog.showErrorBox('Error', 'No se pudo resetear el sistema: ' + error.message);
    }
}

// ============================================
// SECCIÓN 7: FUNCIONES DE BASE DE DATOS
// ============================================

// Exportar Base de Datos
async function exportarBaseDatos() {
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
        title: 'Exportar Base de Datos',
        defaultPath: path.join(app.getPath('documents'), `backup_dental_${new Date().toISOString().slice(0,10)}.db`),
        filters: [
            { name: 'Archivos de Base de Datos', extensions: ['db', 'sqlite', 'sqlite3'] }
        ]
    });

    if (canceled || !filePath) return;

    try {
        fs.copyFileSync(DB_PATH, filePath);
        
        dialog.showMessageBox(mainWindow, {
            type: 'info',
            buttons: ['OK'],
            title: 'Exportación exitosa',
            message: 'Base de datos exportada correctamente',
            detail: `Archivo guardado en:\n${filePath}`
        });
    } catch (error) {
        dialog.showErrorBox('Error', 'No se pudo exportar la base de datos: ' + error.message);
    }
}

// ============================================
// IMPORTAR BASE DE DATOS - VERSIÓN QUE COMBINA DATOS
// ============================================
async function importarBaseDatos() {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
        title: 'Importar Base de Datos',
        properties: ['openFile'],
        filters: [
            { name: 'Archivos de Base de Datos', extensions: ['db', 'sqlite', 'sqlite3'] }
        ]
    });

    if (canceled || filePaths.length === 0) return;

    const respuesta = await dialog.showMessageBox(mainWindow, {
        type: 'question',
        buttons: ['Sí, combinar', 'No, cancelar'],
        defaultId: 1,
        title: '⚠️ Confirmar importación',
        message: '¿Combinar base de datos?',
        detail: 'Esta acción AGREGARÁ los pacientes de la base de datos importada a los existentes.\n\nLos pacientes con el mismo código se omitirán automáticamente.\n\n¿Continuar?'
    });

    if (respuesta.response === 1) return;

    try {
        // Crear backup automático antes de combinar
        const backupAutomatico = path.join(BACKUP_PATH, `pre_merge_backup_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.db`);
        fs.copyFileSync(DB_PATH, backupAutomatico);
        
        console.log('📦 Backup creado antes de combinar:', backupAutomatico);

        // Abrir la base de datos a importar
        const importDb = new sqlite3.Database(filePaths[0]);

        // ========================================
        // COMBINAR PACIENTES
        // ========================================
        await new Promise((resolve, reject) => {
            db.serialize(() => {
                db.run("BEGIN TRANSACTION");

                importDb.all("SELECT * FROM pacientes", async (err, pacientesImportados) => {
                    if (err) {
                        console.error('Error leyendo pacientes importados:', err);
                        db.run("ROLLBACK");
                        reject(err);
                        return;
                    }

                    console.log(`📊 Encontrados ${pacientesImportados.length} pacientes para importar`);

                    let importados = 0;
                    let omitidos = 0;

                    for (const p of pacientesImportados) {
                        const existente = await new Promise((res) => {
                            db.get("SELECT id FROM pacientes WHERE codigo = ?", [p.codigo], (err, row) => {
                                res(row);
                            });
                        });

                        if (!existente) {
                            await new Promise((res, rej) => {
                                db.run(`
                                    INSERT INTO pacientes (
                                        codigo, fecha_registro, primer_nombre, segundo_nombre,
                                        apellidos, edad, sexo, telefono, origen, direccion,
                                        dpi, ocupacion, email, estado_civil, responsable_nombre,
                                        responsable_dpi, responsable_sexo, responsable_edad,
                                        responsable_parentesco, responsable_telefono, fecha, hora
                                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                                `, [
                                    p.codigo, p.fecha_registro, p.primer_nombre, p.segundo_nombre,
                                    p.apellidos, p.edad, p.sexo, p.telefono, p.origen, p.direccion,
                                    p.dpi, p.ocupacion, p.email, p.estado_civil, p.responsable_nombre,
                                    p.responsable_dpi, p.responsable_sexo, p.responsable_edad,
                                    p.responsable_parentesco, p.responsable_telefono, p.fecha, p.hora
                                ], function(err) {
                                    if (err) rej(err);
                                    else res(this.lastID);
                                });
                            });
                            importados++;
                        } else {
                            omitidos++;
                        }
                    }

                    console.log(`✅ ${importados} pacientes importados, ${omitidos} omitidos`);

                    // Importar historias médicas
                    importDb.all("SELECT * FROM historias_medicas", async (err, historias) => {
                        if (!err && historias) {
                            for (const h of historias) {
                                const paciente = await new Promise((res) => {
                                    db.get(`SELECT id FROM pacientes WHERE codigo = (SELECT codigo FROM pacientes WHERE id = ?)`, 
                                        [h.paciente_id], (err, row) => res(row));
                                });

                                if (paciente) {
                                    await new Promise((res) => {
                                        db.run(`INSERT OR REPLACE INTO historias_medicas (paciente_id, medicamentos, condiciones, observaciones) VALUES (?, ?, ?, ?)`,
                                            [paciente.id, h.medicamentos, h.condiciones, h.observaciones], res);
                                    });
                                }
                            }
                        }

                        // Importar tratamientos
                        importDb.all("SELECT * FROM tratamientos", async (err, tratamientos) => {
                            if (!err && tratamientos) {
                                for (const t of tratamientos) {
                                    const paciente = await new Promise((res) => {
                                        db.get(`SELECT id FROM pacientes WHERE codigo = (SELECT codigo FROM pacientes WHERE id = ?)`, 
                                            [t.paciente_id], (err, row) => res(row));
                                    });

                                    if (paciente) {
                                        await new Promise((res) => {
                                            db.run(`INSERT INTO tratamientos (paciente_id, pieza, tratamiento, precio, abono, fecha, saldo) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                                                [paciente.id, t.pieza, t.tratamiento, t.precio, t.abono, t.fecha, t.saldo], res);
                                        });
                                    }
                                }
                            }

                            // Importar radiografías
                            importDb.all("SELECT * FROM radiografias", async (err, radiografias) => {
                                if (!err && radiografias) {
                                    for (const r of radiografias) {
                                        const paciente = await new Promise((res) => {
                                            db.get(`SELECT id FROM pacientes WHERE codigo = (SELECT codigo FROM pacientes WHERE id = ?)`, 
                                                [r.paciente_id], (err, row) => res(row));
                                        });

                                        if (paciente) {
                                            await new Promise((res) => {
                                                db.run(`INSERT INTO radiografias (paciente_id, nombre, tipo, tamaño, descripcion, data, fecha) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                                                    [paciente.id, r.nombre, r.tipo, r.tamaño, r.descripcion, r.data, r.fecha], res);
                                            });
                                        }
                                    }
                                }

                                db.run("COMMIT", (err) => {
                                    if (err) {
                                        console.error('Error al hacer commit:', err);
                                        db.run("ROLLBACK");
                                        reject(err);
                                    } else {
                                        console.log('✅ Combinación completada');
                                        resolve();
                                    }
                                });
                            });
                        });
                    });
                });
            });
        });

        importDb.close();

        await dialog.showMessageBox(mainWindow, {
            type: 'info',
            buttons: ['OK'],
            title: 'Importación exitosa',
            message: 'Base de datos combinada correctamente',
            detail: `Backup guardado en:\n${backupAutomatico}\n\nLa aplicación se reiniciará.`
        }).then(() => {
            app.relaunch();
            app.exit();
        });

    } catch (error) {
        console.error('Error combinando base de datos:', error);
        dialog.showErrorBox('Error', 'No se pudo combinar la base de datos: ' + error.message);
    }
}

// Compactar Base de Datos
function compactarBaseDatos() {
    dialog.showMessageBox(mainWindow, {
        type: 'question',
        buttons: ['Sí, compactar', 'Cancelar'],
        defaultId: 1,
        title: 'Compactar Base de Datos',
        message: '¿Compactar la base de datos?',
        detail: 'Esta operación optimizará el tamaño y rendimiento de la base de datos.'
    }).then(({ response }) => {
        if (response === 0) {
            db.run("VACUUM", (err) => {
                if (err) {
                    dialog.showErrorBox('Error', 'No se pudo compactar la base de datos: ' + err.message);
                } else {
                    dialog.showMessageBox(mainWindow, {
                        type: 'info',
                        buttons: ['OK'],
                        title: 'Compactación exitosa',
                        message: 'Base de datos compactada correctamente',
                        detail: 'El rendimiento de la base de datos ha sido optimizado.'
                    });
                }
            });
        }
    });
}

// ============================================
// SECCIÓN 8: GENERAR PDF - VERSIÓN CON TAMAÑO CARTA
// ============================================
async function generarPDF(textoPlano, filePath) {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({
                size: 'LETTER',        // ← CAMBIADO DE 'A4' A 'LETTER' (TAMAÑO CARTA)
                margin: 50,             // Márgenes de 50 puntos (aproximadamente 0.7 pulgadas)
                layout: 'portrait',      // Orientación vertical
                bufferPages: true
            });
            
            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);
            
            // Usar fuente Courier para mejor compatibilidad
            doc.font('Courier');
            
            // Dividir el texto en líneas
            const lines = textoPlano.split('\n');
            
            // Escribir línea por línea
            for (const line of lines) {
                if (line.trim().length > 0) {
                    doc.fontSize(10)
                        .fillColor('#000000')
                        .text(line);
                } else {
                    doc.moveDown(0.2);
                }
            }
            
            
            doc.end();
            
            stream.on('finish', () => {
                console.log('✅ PDF generado correctamente en tamaño carta:', filePath);
                resolve(filePath);
            });
            
            stream.on('error', reject);
            
        } catch (error) {
            console.error('❌ Error generando PDF:', error);
            reject(error);
        }
    });
}

// ============================================
// SECCIÓN 9: CREAR MENÚ PERSONALIZADO
// ============================================
function crearMenu() {
    const template = [
        {
            label: '📁 Archivo',
            submenu: [
                {
                    label: '🆕 Nuevo Paciente',
                    accelerator: 'CmdOrCtrl+N',
                    click: () => {
                        mainWindow.webContents.send('menu-action', 'nuevo-paciente');
                    }
                },
                {
                    label: '💾 Guardar',
                    accelerator: 'CmdOrCtrl+S',
                    click: () => {
                        mainWindow.webContents.send('menu-action', 'guardar');
                    }
                },
                {
                    label: '📄 Exportar a PDF',
                    accelerator: 'CmdOrCtrl+P',
                    click: () => {
                        mainWindow.webContents.send('menu-action', 'exportar-pdf');
                    }
                },
                { type: 'separator' },
                {
                    label: '📤 Exportar Base de Datos',
                    click: exportarBaseDatos
                },
                {
                    label: '📥 Importar Base de Datos (Combinar)',
                    click: importarBaseDatos
                },
                { type: 'separator' },
                {
                    label: '❌ Salir',
                    accelerator: 'CmdOrCtrl+Q',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'question',
                            buttons: ['Sí, salir', 'Cancelar'],
                            defaultId: 1,
                            title: 'Confirmar salida',
                            message: '¿Estás seguro de que quieres salir?',
                            detail: 'Se cerrará la aplicación.'
                        }).then(({ response }) => {
                            if (response === 0) {
                                app.quit();
                            }
                        });
                    }
                }
            ]
        },
        
        {
            label: '🛠️ Herramientas',
            submenu: [
                {
                    label: '🗜️ Compactar Base de Datos',
                    click: compactarBaseDatos
                },
                { type: 'separator' },
                {
                    label: '⚠️ RESETEAR SISTEMA',
                    click: resetearSistema
                }
            ]
        },
        
        {
            label: '✏️ Edición',
            submenu: [
                { role: 'undo', label: '↩️ Deshacer' },
                { role: 'redo', label: '↪️ Rehacer' },
                { type: 'separator' },
                { role: 'cut', label: '✂️ Cortar' },
                { role: 'copy', label: '📋 Copiar' },
                { role: 'paste', label: '📌 Pegar' },
                { role: 'selectAll', label: '🔍 Seleccionar Todo' }
            ]
        },
        
        {
            label: '👁️ Ver',
            submenu: [
                {
                    label: '🔄 Recargar',
                    accelerator: 'CmdOrCtrl+R',
                    click: () => {
                        mainWindow.reload();
                    }
                },
                {
                    label: '🔍 Acercar',
                    accelerator: 'CmdOrCtrl+Plus',
                    click: () => {
                        const zoomFactor = mainWindow.webContents.getZoomFactor();
                        mainWindow.webContents.setZoomFactor(zoomFactor + 0.1);
                    }
                },
                {
                    label: '🔎 Alejar',
                    accelerator: 'CmdOrCtrl+-',
                    click: () => {
                        const zoomFactor = mainWindow.webContents.getZoomFactor();
                        mainWindow.webContents.setZoomFactor(Math.max(0.5, zoomFactor - 0.1));
                    }
                },
                {
                    label: '🔄 Restablecer Zoom',
                    accelerator: 'CmdOrCtrl+0',
                    click: () => {
                        mainWindow.webContents.setZoomFactor(1.0);
                    }
                },
                { type: 'separator' },
                {
                    label: '🖥️ Pantalla Completa',
                    accelerator: 'F11',
                    click: () => {
                        mainWindow.setFullScreen(!mainWindow.isFullScreen());
                    }
                },
                {
                    label: '🛠️ Herramientas de Desarrollo',
                    accelerator: 'F12',
                    click: () => {
                        mainWindow.webContents.toggleDevTools();
                    }
                }
            ]
        },
        
        {
            label: '❓ Ayuda',
            submenu: [
                {
                    label: '📋 Acerca de',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            buttons: ['OK'],
                            title: 'Acerca del Sistema Dental',
                            message: 'Sistema de Gestión Dental',
                            detail: `Autor: YrsN_Ap\nVersión: ${app.getVersion()}\n\nSistema de gestión dental completo con:\n• Gestión de pacientes\n• Historia médica\n• Plan de tratamiento\n• Radiografías\n• Exportación a PDF\n• Recordatorios WhatsApp\n• Google Calendar\n\n© 2026 - Todos los derechos reservados.`,
                            icon: path.join(__dirname, 'build', 'icon.png')
                        });
                    }
                },
                {
                    label: '📚 Guía Rápida',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            buttons: ['OK'],
                            title: 'Guía Rápida',
                            message: 'Atajos de teclado:',
                            detail: `• Ctrl+N: Nuevo paciente\n• Ctrl+S: Guardar\n• Ctrl+P: Exportar PDF\n• Ctrl+W: WhatsApp\n• F2: Editar paciente\n• Ctrl+F: Buscar\n• F11: Pantalla completa\n• Ctrl+Q: Salir`
                        });
                    }
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

// ============================================
// SECCIÓN 10: CREAR VENTANA PRINCIPAL
// ============================================
function crearVentanaPrincipal() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1200,
        minHeight: 700,
        icon: path.join(__dirname, 'build', 'icon.png'),
        show: false,
        backgroundColor: '#f8fafc',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: false,
            zoomFactor: 1.0,
            backgroundThrottling: false
        },
        frame: true,
        titleBarStyle: 'default'
    });

    mainWindow.loadFile('index.html');

    mainWindow.once('ready-to-show', () => {
        setTimeout(() => {
            if (mainWindow && !mainWindow.isDestroyed()) {
                mainWindow.show();
                mainWindow.focus();
                console.log('✅ Ventana mostrada');
            }
        }, 100);
    });

    mainWindow.on('close', (e) => {
        const choice = dialog.showMessageBoxSync(mainWindow, {
            type: 'question',
            buttons: ['Sí, salir', 'Cancelar'],
            defaultId: 1,
            title: 'Confirmar salida',
            message: '¿Estás seguro de que quieres salir?',
            detail: 'Se cerrará la aplicación.'
        });
        
        if (choice === 1) {
            e.preventDefault();
        }
    });

    crearMenu();
}

// ============================================
// SECCIÓN 11: API PARA EL FRONTEND
// ============================================
function setupIpcHandlers() {
    
    ipcMain.handle('db-query', async (event, sql, params = []) => {
        return new Promise((resolve, reject) => {
            db.all(sql, params, (err, rows) => {
                if (err) {
                    console.error('❌ Error en query:', err);
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    });

    ipcMain.handle('db-run', async (event, sql, params = []) => {
        return new Promise((resolve, reject) => {
            db.run(sql, params, function(err) {
                if (err) {
                    console.error('❌ Error en run:', err);
                    reject(err);
                } else {
                    resolve({ lastID: this.lastID, changes: this.changes });
                }
            });
        });
    });

    ipcMain.handle('save-pdf', async (event, htmlContent, fileName, code) => {
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
        title: 'Guardar PDF',
        defaultPath: path.join(app.getPath('documents'), `${fileName}_${code}.pdf`),
        filters: [
            { name: 'Documentos PDF', extensions: ['pdf'] }
        ]
    });

    if (canceled || !filePath) return null;

    try {
        await generarPDF(htmlContent, filePath);
        return filePath;
    } catch (error) {
        console.error('❌ Error guardando PDF:', error);
        throw error;
    }
    });   

    ipcMain.handle('get-app-info', () => {
        return {
            version: app.getVersion(),
            name: app.getName(),
            path: app.getPath('userData')
        };
    });

    ipcMain.handle('show-message', async (event, options) => {
        return await dialog.showMessageBox(mainWindow, options);
    });

    ipcMain.handle('show-open-dialog', async (event, options) => {
        return await dialog.showOpenDialog(mainWindow, options);
    });

    ipcMain.handle('shell-open-external', async (event, url) => {
        return await shell.openExternal(url);
    });

    ipcMain.handle('zoom-in', () => {
        const zoomFactor = mainWindow.webContents.getZoomFactor();
        mainWindow.webContents.setZoomFactor(zoomFactor + 0.1);
    });

    ipcMain.handle('zoom-out', () => {
        const zoomFactor = mainWindow.webContents.getZoomFactor();
        mainWindow.webContents.setZoomFactor(Math.max(0.5, zoomFactor - 0.1));
    });

    ipcMain.handle('zoom-reset', () => {
        mainWindow.webContents.setZoomFactor(1.0);
    });

    ipcMain.handle('show-message-box', async (event, options) => {
        return await dialog.showMessageBox(mainWindow, options);
    });
    
    ipcMain.handle('show-save-dialog', async (event, options) => {
        return await dialog.showSaveDialog(mainWindow, options);
    });
    
    ipcMain.handle('show-error-box', async (event, title, content) => {
        return dialog.showErrorBox(title, content);
    });
}

// ============================================
// SECCIÓN 12: INICIALIZAR APLICACIÓN
// ============================================
app.whenReady().then(async () => {
    console.log('🚀 Iniciando Sistema Dental...');
    console.log('📂 User Data Path:', app.getPath('userData'));
    
    try {
        await inicializarBaseDatos();
        setupIpcHandlers();
        crearVentanaPrincipal();
        
        console.log('✅ Sistema Dental iniciado');
    } catch (error) {
        console.error('❌ Error iniciando:', error);
        dialog.showErrorBox('Error', 'No se pudo iniciar: ' + error.message);
        app.quit();
    }
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        crearVentanaPrincipal();
    }
});

app.on('will-quit', () => {
    if (db) {
        db.close((err) => {
            if (err) console.error('❌ Error cerrando DB:', err);
            else console.log('✅ Base de datos cerrada');
        });
    }
});

process.on('uncaughtException', (error) => {
    console.error('❌ Excepción no capturada:', error);
    dialog.showErrorBox('Error', 'Ocurrió un error: ' + error.message);
});

process.on('unhandledRejection', (reason) => {
    console.error('❌ Promesa rechazada:', reason);
});