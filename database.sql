CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'user', -- 'admin', 'user'
    theme TEXT DEFAULT 'light',
    suscripcion_activa INTEGER DEFAULT 1,
    ultimo_pago TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS condominios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    direccion TEXT,
    rif TEXT,
    user_id INTEGER,
    fondo_reserva_porcentaje REAL DEFAULT 10,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS unidades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    condominio_id INTEGER,
    numero TEXT NOT NULL,
    propietario TEXT,
    alicuota REAL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (condominio_id) REFERENCES condominios(id)
);

CREATE TABLE IF NOT EXISTS gastos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    condominio_id INTEGER,
    descripcion TEXT NOT NULL,
    monto REAL NOT NULL,
    fecha TEXT NOT NULL,
    tipo TEXT DEFAULT 'egreso', -- 'ingreso' (otros), 'egreso' (gasto común)
    categoria TEXT, -- 'mantenimiento', 'servicios', 'reparaciones', 'extraordinario'
    estado TEXT DEFAULT 'pendiente', -- 'pagado', 'pendiente'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (condominio_id) REFERENCES condominios(id)
);

CREATE TABLE IF NOT EXISTS personal (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    condominio_id INTEGER,
    nombre TEXT NOT NULL,
    cargo TEXT, -- 'vigilante', 'conserje', 'mantenimiento'
    telefono TEXT,
    salario REAL,
    fecha_ingreso TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (condominio_id) REFERENCES condominios(id)
);

-- Nuevas tablas para control de personal
CREATE TABLE IF NOT EXISTS asistencia (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    personal_id INTEGER,
    fecha TEXT NOT NULL,
    estado TEXT DEFAULT 'presente', -- 'presente', 'ausente', 'justificado'
    observacion TEXT,
    FOREIGN KEY (personal_id) REFERENCES personal(id)
);

CREATE TABLE IF NOT EXISTS prestamos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    personal_id INTEGER,
    monto REAL NOT NULL,
    fecha TEXT NOT NULL,
    motivo TEXT,
    estado TEXT DEFAULT 'pendiente', -- 'pendiente', 'pagado'
    FOREIGN KEY (personal_id) REFERENCES personal(id)
);

CREATE TABLE IF NOT EXISTS permisos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    personal_id INTEGER,
    fecha_inicio TEXT NOT NULL,
    fecha_fin TEXT NOT NULL,
    motivo TEXT,
    tipo TEXT, -- 'vacaciones', 'enfermedad', 'otro'
    FOREIGN KEY (personal_id) REFERENCES personal(id)
);

-- Tablas para recibos y pagos (ingresos)
CREATE TABLE IF NOT EXISTS recibos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    unidad_id INTEGER,
    mes TEXT NOT NULL, -- 'YYYY-MM'
    monto_total REAL NOT NULL,
    alicuota_calculada REAL NOT NULL,
    estado TEXT DEFAULT 'pendiente', -- 'pendiente', 'pagado'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (unidad_id) REFERENCES unidades(id)
);

CREATE TABLE IF NOT EXISTS pagos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recibo_id INTEGER,
    monto REAL NOT NULL,
    fecha_pago TEXT NOT NULL,
    metodo_pago TEXT, -- 'transferencia', 'efectivo', 'pago movil'
    referencia TEXT,
    FOREIGN KEY (recibo_id) REFERENCES recibos(id)
);

-- Tabla para comentarios del sistema (Feedback)
CREATE TABLE IF NOT EXISTS comentarios_sistema (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    pantalla TEXT,
    comentario TEXT NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES usuarios(id)
);

-- Tabla para nóminas mensuales (sueldos devengados)
CREATE TABLE IF NOT EXISTS nominas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    personal_id INTEGER,
    mes TEXT NOT NULL, -- 'YYYY-MM'
    sueldo_base REAL NOT NULL,
    bonos REAL DEFAULT 0,
    horas_extras REAL DEFAULT 0,
    prestamos_deducidos REAL DEFAULT 0,
    descuentos REAL DEFAULT 0, -- Leyes, seguridad social, etc.
    monto_neto REAL NOT NULL,
    fecha_pago TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (personal_id) REFERENCES personal(id)
);

-- Insert admin user
INSERT OR REPLACE INTO usuarios (username, email, password_hash, role, suscripcion_activa) 
VALUES ('admin', 'admin@example.com', '$2a$10$07pLliTADC0MJEUHmw8tLOSUfsfhVAv3wYTvbnHrTByyseI.9DwiO', 'admin', 1);
-- password is 'admin123' (bcrypt hash)
