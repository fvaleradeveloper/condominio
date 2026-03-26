-- Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user', -- 'admin', 'user'
    theme VARCHAR(20) DEFAULT 'light',
    suscripcion_activa BOOLEAN DEFAULT TRUE,
    ultimo_pago DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Condominios
CREATE TABLE IF NOT EXISTS condominios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    direccion TEXT,
    rif VARCHAR(50),
    user_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    fondo_reserva_porcentaje REAL DEFAULT 10,
    formato_fecha VARCHAR(50) DEFAULT 'DD/MM/YYYY',
    formato_hora VARCHAR(50) DEFAULT 'HH:mm',
    simbolo_moneda VARCHAR(10) DEFAULT 'S/',
    ubicacion VARCHAR(100) DEFAULT 'Perú',
    logo_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Unidades
CREATE TABLE IF NOT EXISTS unidades (
    id SERIAL PRIMARY KEY,
    condominio_id INTEGER REFERENCES condominios(id) ON DELETE CASCADE,
    numero VARCHAR(50) NOT NULL,
    propietario VARCHAR(100),
    alicuota REAL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Gastos
CREATE TABLE IF NOT EXISTS gastos (
    id SERIAL PRIMARY KEY,
    condominio_id INTEGER REFERENCES condominios(id) ON DELETE CASCADE,
    descripcion TEXT NOT NULL,
    monto REAL NOT NULL,
    fecha DATE NOT NULL,
    tipo VARCHAR(20) DEFAULT 'egreso', -- 'ingreso', 'egreso'
    categoria VARCHAR(50),
    estado VARCHAR(20) DEFAULT 'pendiente', -- 'pagado', 'pendiente'
    tipo_comprobante VARCHAR(50) DEFAULT 'Boleta',
    serie_correlativo VARCHAR(100),
    igv_monto REAL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Personal
CREATE TABLE IF NOT EXISTS personal (
    id SERIAL PRIMARY KEY,
    condominio_id INTEGER REFERENCES condominios(id) ON DELETE CASCADE,
    nombre VARCHAR(100) NOT NULL,
    cargo VARCHAR(100),
    telefono VARCHAR(50),
    salario REAL,
    fecha_ingreso DATE,
    asignacion_familiar BOOLEAN DEFAULT FALSE,
    regimen_pensionario VARCHAR(50) DEFAULT 'ONP',
    afp_nombre VARCHAR(50),
    cuspp VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Asistencia
CREATE TABLE IF NOT EXISTS asistencia (
    id SERIAL PRIMARY KEY,
    personal_id INTEGER REFERENCES personal(id) ON DELETE CASCADE,
    fecha DATE NOT NULL,
    estado VARCHAR(20) DEFAULT 'presente', -- 'presente', 'ausente', 'justificado'
    observacion TEXT
);

-- Préstamos
CREATE TABLE IF NOT EXISTS prestamos (
    id SERIAL PRIMARY KEY,
    personal_id INTEGER REFERENCES personal(id) ON DELETE CASCADE,
    monto REAL NOT NULL,
    saldo_pendiente REAL NOT NULL,
    fecha DATE NOT NULL,
    motivo TEXT,
    estado VARCHAR(20) DEFAULT 'pendiente' -- 'pendiente', 'pagado'
);

-- Permisos
CREATE TABLE IF NOT EXISTS permisos (
    id SERIAL PRIMARY KEY,
    personal_id INTEGER REFERENCES personal(id) ON DELETE CASCADE,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    motivo TEXT,
    tipo VARCHAR(50) -- 'vacaciones', 'enfermedad', 'otro'
);

-- Recibos
CREATE TABLE IF NOT EXISTS recibos (
    id SERIAL PRIMARY KEY,
    unidad_id INTEGER REFERENCES unidades(id) ON DELETE CASCADE,
    mes VARCHAR(7) NOT NULL, -- 'YYYY-MM'
    monto_total REAL NOT NULL,
    alicuota_calculada REAL NOT NULL,
    estado VARCHAR(20) DEFAULT 'pendiente',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pagos
CREATE TABLE IF NOT EXISTS pagos (
    id SERIAL PRIMARY KEY,
    recibo_id INTEGER REFERENCES recibos(id) ON DELETE CASCADE,
    monto REAL NOT NULL,
    fecha_pago DATE NOT NULL,
    metodo_pago VARCHAR(50),
    referencia VARCHAR(100)
);

-- Feedback
CREATE TABLE IF NOT EXISTS comentarios_sistema (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    pantalla VARCHAR(100),
    comentario TEXT NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Nóminas
CREATE TABLE IF NOT EXISTS nominas (
    id SERIAL PRIMARY KEY,
    personal_id INTEGER REFERENCES personal(id) ON DELETE CASCADE,
    mes VARCHAR(7) NOT NULL, -- 'YYYY-MM'
    sueldo_base REAL NOT NULL,
    bonos REAL DEFAULT 0,
    horas_extras REAL DEFAULT 0,
    prestamos_deducidos REAL DEFAULT 0,
    descuentos REAL DEFAULT 0,
    monto_neto REAL NOT NULL,
    fecha_pago DATE,
    essalud_monto REAL DEFAULT 0,
    afp_monto REAL DEFAULT 0,
    onp_monto REAL DEFAULT 0,
    asignacion_familiar_monto REAL DEFAULT 0,
    gratificacion_monto REAL DEFAULT 0,
    cts_monto REAL DEFAULT 0,
    bono_extraordinario_monto REAL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar usuario admin inicial (password: admin123)
INSERT INTO usuarios (username, email, password_hash, role, suscripcion_activa) 
VALUES ('admin', 'admin@example.com', '$2a$10$07pLliTADC0MJEUHmw8tLOSUfsfhVAv3wYTvbnHrTByyseI.9DwiO', 'admin', TRUE)
ON CONFLICT (username) DO NOTHING;
