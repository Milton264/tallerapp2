const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4'
});

const TABLES = [
`CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  rol ENUM('admin','tecnico','usuario') NOT NULL DEFAULT 'usuario',
  especialidad VARCHAR(100),
  activo TINYINT(1) DEFAULT 1,
  foto VARCHAR(255),
  telefono VARCHAR(20),
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)`,
`CREATE TABLE IF NOT EXISTS codigos_invitacion (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(80) UNIQUE NOT NULL,
  rol ENUM('admin','tecnico','usuario') NOT NULL,
  generado_por INT,
  usado TINYINT(1) DEFAULT 0,
  usado_en TIMESTAMP NULL,
  usado_por_email VARCHAR(150),
  expira_en TIMESTAMP NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)`,
`CREATE TABLE IF NOT EXISTS clientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  email VARCHAR(150),
  telefono VARCHAR(20) NOT NULL,
  dui VARCHAR(20),
  nit VARCHAR(20),
  direccion TEXT,
  firma_digital TEXT,
  activo TINYINT(1) DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)`,
`CREATE TABLE IF NOT EXISTS vehiculos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id INT NOT NULL,
  marca VARCHAR(80) NOT NULL,
  modelo VARCHAR(80) NOT NULL,
  anio YEAR NOT NULL,
  placa VARCHAR(20) NOT NULL,
  vin VARCHAR(50),
  color VARCHAR(50),
  kilometraje INT,
  tipo ENUM('sedan','pickup','suv','moto','camion','otro') DEFAULT 'sedan',
  activo TINYINT(1) DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE RESTRICT
)`,
`CREATE TABLE IF NOT EXISTS ordenes_trabajo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero_orden VARCHAR(20) UNIQUE NOT NULL,
  vehiculo_id INT NOT NULL,
  cliente_id INT NOT NULL,
  tecnico_id INT,
  creado_por INT,
  estado ENUM('recibido','diagnostico','esperando_repuestos','en_reparacion','terminado','listo_recoger','entregado','cancelado') DEFAULT 'recibido',
  nivel_combustible TINYINT DEFAULT 0,
  kilometraje_entrada INT,
  observaciones_entrada TEXT,
  firma_cliente TEXT,
  firma_aceptada TINYINT(1) DEFAULT 0,
  fecha_prometida DATETIME,
  prioridad ENUM('baja','normal','alta','urgente') DEFAULT 'normal',
  total_estimado DECIMAL(10,2) DEFAULT 0,
  total_final DECIMAL(10,2) DEFAULT 0,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (vehiculo_id) REFERENCES vehiculos(id),
  FOREIGN KEY (cliente_id) REFERENCES clientes(id),
  FOREIGN KEY (tecnico_id) REFERENCES usuarios(id),
  FOREIGN KEY (creado_por) REFERENCES usuarios(id)
)`,
`CREATE TABLE IF NOT EXISTS fotos_vehiculo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orden_id INT NOT NULL,
  url VARCHAR(500) NOT NULL,
  tipo ENUM('frontal','trasera','lateral_izq','lateral_der','interior','detalle','otro') DEFAULT 'otro',
  descripcion VARCHAR(255),
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id) ON DELETE CASCADE
)`,
`CREATE TABLE IF NOT EXISTS checklist_entrada (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orden_id INT NOT NULL,
  item VARCHAR(150) NOT NULL,
  estado ENUM('ok','danado','falta','no_aplica') DEFAULT 'ok',
  observacion VARCHAR(255),
  FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id) ON DELETE CASCADE
)`,
`CREATE TABLE IF NOT EXISTS diagnosticos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orden_id INT NOT NULL,
  tecnico_id INT NOT NULL,
  sistema ENUM('motor','frenos','suspension','electronica','transmision','ac','escape','carroceria','otro') NOT NULL,
  problema TEXT NOT NULL,
  gravedad ENUM('leve','media','grave','critica') NOT NULL,
  recomendacion TEXT,
  resuelto TINYINT(1) DEFAULT 0,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id) ON DELETE CASCADE,
  FOREIGN KEY (tecnico_id) REFERENCES usuarios(id)
)`,
`CREATE TABLE IF NOT EXISTS proveedores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  contacto VARCHAR(150),
  telefono VARCHAR(20),
  email VARCHAR(150),
  direccion TEXT,
  tiempo_entrega_dias TINYINT DEFAULT 1,
  activo TINYINT(1) DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)`,
`CREATE TABLE IF NOT EXISTS inventario (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) UNIQUE NOT NULL,
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT,
  categoria VARCHAR(80),
  marca VARCHAR(80),
  stock INT DEFAULT 0,
  stock_minimo INT DEFAULT 5,
  precio_costo DECIMAL(10,2) NOT NULL,
  precio_venta DECIMAL(10,2) NOT NULL,
  proveedor_id INT,
  compatibilidad TEXT,
  activo TINYINT(1) DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (proveedor_id) REFERENCES proveedores(id)
)`,
`CREATE TABLE IF NOT EXISTS movimientos_inventario (
  id INT AUTO_INCREMENT PRIMARY KEY,
  inventario_id INT NOT NULL,
  orden_id INT,
  usuario_id INT NOT NULL,
  tipo ENUM('entrada','salida','ajuste','devolucion') NOT NULL,
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(10,2),
  motivo VARCHAR(255),
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (inventario_id) REFERENCES inventario(id),
  FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
)`,
`CREATE TABLE IF NOT EXISTS presupuesto_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orden_id INT NOT NULL,
  tipo ENUM('repuesto','mano_obra','otro') NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  inventario_id INT,
  cantidad DECIMAL(10,2) DEFAULT 1,
  precio_unitario DECIMAL(10,2) NOT NULL,
  descuento DECIMAL(5,2) DEFAULT 0,
  subtotal DECIMAL(10,2) NOT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id) ON DELETE CASCADE,
  FOREIGN KEY (inventario_id) REFERENCES inventario(id)
)`,
`CREATE TABLE IF NOT EXISTS presupuestos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orden_id INT NOT NULL UNIQUE,
  subtotal DECIMAL(10,2) DEFAULT 0,
  impuesto DECIMAL(10,2) DEFAULT 0,
  descuento DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) DEFAULT 0,
  tiempo_estimado_horas DECIMAL(5,2) DEFAULT 0,
  estado ENUM('pendiente','aprobado','rechazado','modificacion_solicitada') DEFAULT 'pendiente',
  aprobado_en TIMESTAMP NULL,
  observaciones TEXT,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id) ON DELETE CASCADE
)`,
`CREATE TABLE IF NOT EXISTS facturas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero_factura VARCHAR(20) UNIQUE NOT NULL,
  orden_id INT NOT NULL,
  cliente_id INT NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  impuesto DECIMAL(10,2) DEFAULT 0,
  descuento DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  estado ENUM('pendiente','parcial','pagada','anulada') DEFAULT 'pendiente',
  metodo_pago ENUM('efectivo','tarjeta','transferencia','mixto') DEFAULT 'efectivo',
  notas TEXT,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id),
  FOREIGN KEY (cliente_id) REFERENCES clientes(id)
)`,
`CREATE TABLE IF NOT EXISTS pagos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  factura_id INT NOT NULL,
  monto DECIMAL(10,2) NOT NULL,
  metodo ENUM('efectivo','tarjeta','transferencia') NOT NULL,
  referencia VARCHAR(100),
  usuario_id INT NOT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (factura_id) REFERENCES facturas(id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
)`,
`CREATE TABLE IF NOT EXISTS documentos_legales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orden_id INT NOT NULL,
  tipo ENUM('autorizacion_reparacion','deslinde_responsabilidad','consentimiento_pruebas','garantia','otro') NOT NULL,
  contenido TEXT NOT NULL,
  firma_cliente TEXT,
  firmado_en TIMESTAMP NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id) ON DELETE CASCADE
)`,
`CREATE TABLE IF NOT EXISTS garantias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orden_id INT NOT NULL,
  descripcion TEXT NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  activa TINYINT(1) DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id)
)`,
`CREATE TABLE IF NOT EXISTS recordatorios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id INT NOT NULL,
  vehiculo_id INT NOT NULL,
  tipo ENUM('aceite','frenos','revision','llanta','otro') NOT NULL,
  mensaje TEXT NOT NULL,
  canal ENUM('whatsapp','email','sms') DEFAULT 'email',
  fecha_envio DATETIME NOT NULL,
  enviado TINYINT(1) DEFAULT 0,
  enviado_en TIMESTAMP NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id),
  FOREIGN KEY (vehiculo_id) REFERENCES vehiculos(id)
)`,
`CREATE TABLE IF NOT EXISTS historial_estados (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orden_id INT NOT NULL,
  estado_anterior VARCHAR(50),
  estado_nuevo VARCHAR(50) NOT NULL,
  usuario_id INT,
  nota TEXT,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
)`,
`CREATE TABLE IF NOT EXISTS ordenes_compra (
  id INT AUTO_INCREMENT PRIMARY KEY,
  proveedor_id INT NOT NULL,
  usuario_id INT NOT NULL,
  estado ENUM('pendiente','enviada','recibida','cancelada') DEFAULT 'pendiente',
  total DECIMAL(10,2) DEFAULT 0,
  notas TEXT,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  recibido_en TIMESTAMP NULL,
  FOREIGN KEY (proveedor_id) REFERENCES proveedores(id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
)`
];

// Datos de prueba reales
const SEED = async (conn) => {
  const [existing] = await conn.execute('SELECT COUNT(*) as c FROM clientes');
  if (existing[0].c > 0) return; // ya hay datos, no insertar de nuevo

  const bcrypt = require('bcryptjs');
  const hash = async (p) => bcrypt.hash(p, 10);

  // Usuarios
  await conn.execute(`INSERT INTO usuarios (nombre, email, password, rol, especialidad, telefono) VALUES
    ('Carlos Mendoza', 'admin@autotaller.com', ?, 'admin', NULL, '7890-1234'),
    ('Roberto Flores', 'roberto@autotaller.com', ?, 'tecnico', 'Motor y Transmision', '7891-2345'),
    ('Ana Beatriz Castro', 'ana@autotaller.com', ?, 'tecnico', 'Electronica Automotriz', '7892-3456'),
    ('Miguel Angel Rivas', 'miguel@autotaller.com', ?, 'tecnico', 'Frenos y Suspension', '7893-4567'),
    ('Juan Perez', 'juan@gmail.com', ?, 'usuario', NULL, '7894-5678'),
    ('Maria Lopez', 'maria@gmail.com', ?, 'usuario', NULL, '7895-6789')
  `, [await hash('admin123'), await hash('tec123'), await hash('tec123'), await hash('tec123'), await hash('user123'), await hash('user123')]);

  // Clientes
  await conn.execute(`INSERT INTO clientes (nombre, email, telefono, dui, direccion) VALUES
    ('Juan Carlos Perez', 'juan@gmail.com', '7894-5678', '01234567-8', 'Col. Escalon, San Salvador'),
    ('Maria Elena Lopez', 'maria@gmail.com', '7895-6789', '09876543-2', 'Col. Miramonte, San Salvador'),
    ('Roberto Antonio Gutierrez', 'roberto.g@gmail.com', '7896-7890', '05555555-5', 'Santa Tecla, La Libertad'),
    ('Diana Marcela Hernandez', 'diana@hotmail.com', '7897-8901', '07777777-7', 'Soyapango, San Salvador'),
    ('Luis Fernando Morales', 'luis.m@gmail.com', '7898-9012', '08888888-8', 'Antiguo Cuscatlan'),
    ('Sofia Guadalupe Ramirez', 'sofia.r@gmail.com', '7899-0123', '03333333-3', 'San Miguel, San Miguel')
  `);

  // Vehiculos
  await conn.execute(`INSERT INTO vehiculos (cliente_id, marca, modelo, anio, placa, vin, color, kilometraje, tipo) VALUES
    (1, 'Toyota', 'Corolla', 2019, 'P-123456', '1NXBR32E75Z425845', 'Blanco', 45200, 'sedan'),
    (1, 'Nissan', 'Frontier', 2020, 'P-234567', '1N6AD0EV5AC412345', 'Gris', 32000, 'pickup'),
    (2, 'Honda', 'CR-V', 2021, 'P-345678', '5J6RW2H53MA012345', 'Negro', 18500, 'suv'),
    (3, 'Chevrolet', 'Silverado', 2018, 'P-456789', '3GCUKREC5JG123456', 'Rojo', 67800, 'pickup'),
    (4, 'Hyundai', 'Tucson', 2022, 'P-567890', 'KM8J3CA46NU012345', 'Azul', 12000, 'suv'),
    (5, 'Ford', 'F-150', 2017, 'P-678901', '1FTEW1EF3HFC12345', 'Blanco', 89400, 'pickup'),
    (6, 'Mazda', 'CX-5', 2023, 'P-789012', 'JM3KFBCM0P0123456', 'Plata', 8200, 'suv')
  `);

  // Proveedores
  await conn.execute(`INSERT INTO proveedores (nombre, contacto, telefono, email, tiempo_entrega_dias) VALUES
    ('AutoParts SV', 'Carlos Jimenes', '2222-1111', 'ventas@autopartssv.com', 1),
    ('Repuestos El Salvador', 'Mario Campos', '2333-2222', 'info@repuestoses.com', 2),
    ('NAPA Auto Parts', 'Ana Recinos', '2444-3333', 'sv@napaparts.com', 3),
    ('Distribuidora Automotriz', 'Pedro Santos', '2555-4444', 'pedidos@distrib.com', 1)
  `);

  // Inventario
  await conn.execute(`INSERT INTO inventario (codigo, nombre, categoria, marca, stock, stock_minimo, precio_costo, precio_venta, proveedor_id) VALUES
    ('FIL-ACE-001', 'Filtro de aceite Toyota', 'Filtros', 'Denso', 24, 5, 3.50, 7.00, 1),
    ('FIL-ACE-002', 'Filtro de aceite Honda', 'Filtros', 'Bosch', 18, 5, 3.80, 7.50, 1),
    ('FIL-AIR-001', 'Filtro de aire Toyota', 'Filtros', 'Denso', 12, 4, 5.00, 10.00, 1),
    ('FIL-COM-001', 'Filtro de combustible universal', 'Filtros', 'WIX', 8, 3, 6.50, 13.00, 2),
    ('ACE-MOT-001', 'Aceite motor 5W-30 1L Castrol', 'Lubricantes', 'Castrol', 60, 10, 8.00, 14.50, 2),
    ('ACE-MOT-002', 'Aceite motor 10W-40 1L Mobil', 'Lubricantes', 'Mobil', 45, 10, 7.50, 13.50, 2),
    ('PAS-FRE-001', 'Pastillas de freno delantero Toyota', 'Frenos', 'Brembo', 6, 3, 22.00, 42.00, 3),
    ('PAS-FRE-002', 'Pastillas de freno Honda CR-V', 'Frenos', 'Brembo', 4, 2, 25.00, 48.00, 3),
    ('DIS-FRE-001', 'Disco de freno Toyota Corolla', 'Frenos', 'Bosch', 3, 2, 35.00, 68.00, 3),
    ('BUJ-001', 'Bujias NGK iridium set x4', 'Encendido', 'NGK', 15, 4, 18.00, 34.00, 1),
    ('BAT-001', 'Bateria 12V 60Ah Bosch', 'Electrico', 'Bosch', 5, 2, 65.00, 120.00, 4),
    ('COR-POL-001', 'Correa de distribucion Toyota', 'Motor', 'Gates', 4, 2, 28.00, 55.00, 3),
    ('AMO-001', 'Amortiguador delantero Toyota (par)', 'Suspension', 'Monroe', 3, 2, 55.00, 98.00, 4),
    ('LLA-005', 'Liquido de frenos DOT4 500ml', 'Fluidos', 'Bosch', 20, 5, 4.50, 9.00, 2),
    ('ANT-001', 'Anticongelante concentrado 1L', 'Fluidos', 'Prestone', 14, 4, 6.00, 11.50, 2)
  `);

  // Ordenes de trabajo
  await conn.execute(`INSERT INTO ordenes_trabajo (numero_orden, vehiculo_id, cliente_id, tecnico_id, creado_por, estado, nivel_combustible, kilometraje_entrada, observaciones_entrada, prioridad, total_estimado) VALUES
    ('OT-2401-1001', 1, 1, 2, 1, 'en_reparacion', 6, 45200, 'Cliente reporta ruido en motor al arrancar', 'alta', 285.00),
    ('OT-2401-1002', 3, 2, 3, 1, 'diagnostico', 4, 18500, 'Luz de Check Engine encendida', 'normal', 0),
    ('OT-2401-1003', 4, 3, 2, 1, 'listo_recoger', 7, 67800, 'Cambio de frenos y aceite programado', 'normal', 195.00),
    ('OT-2401-1004', 5, 4, 4, 1, 'esperando_repuestos', 3, 12000, 'Suspension delantera hace ruido', 'alta', 320.00),
    ('OT-2401-1005', 6, 5, 2, 1, 'recibido', 5, 89400, 'Revision general, mantenimiento 90000km', 'normal', 0),
    ('OT-2401-1006', 2, 1, 3, 1, 'terminado', 8, 32000, 'Cambio de bateria y bujias', 'baja', 168.00)
  `);

  // Diagnosticos
  await conn.execute(`INSERT INTO diagnosticos (orden_id, tecnico_id, sistema, problema, gravedad, recomendacion, resuelto) VALUES
    (1, 2, 'motor', 'Fuga de aceite en empaque de valvulas. Se escucha golpeteo metalico al arrancar frio.', 'grave', 'Cambio inmediato de empaque de valvulas y revision de nivel de aceite', 0),
    (2, 3, 'electronica', 'Codigo de falla P0420 - Eficiencia del catalizador banco 1 por debajo del limite.', 'media', 'Revisar sensor O2 trasero, evaluar estado del catalizador', 0),
    (3, 2, 'frenos', 'Pastillas de freno desgastadas al 10% de vida util. Discos con ralladuras leves.', 'grave', 'Cambio de pastillas delanteras y traseras. Rectificar discos.', 1),
    (4, 4, 'suspension', 'Bujes de barra estabilizadora desgastados. Amortiguadores delanteros con fuga de aceite.', 'grave', 'Cambio de amortiguadores delanteros y kit de bujes completo', 0),
    (6, 3, 'electronica', 'Bateria con voltaje de 11.2V. Bujias con 60,000km de uso, electrodo desgastado.', 'media', 'Cambio de bateria 60Ah y set de bujias NGK iridium', 1)
  `);

  // Presupuestos e items
  await conn.execute(`INSERT INTO presupuestos (orden_id, subtotal, impuesto, total, tiempo_estimado_horas, estado, aprobado_en) VALUES
    (1, 252.21, 32.79, 285.00, 4.0, 'aprobado', NOW()),
    (3, 172.57, 22.43, 195.00, 2.5, 'aprobado', NOW()),
    (4, 283.19, 36.81, 320.00, 5.0, 'pendiente', NULL),
    (6, 148.67, 19.33, 168.00, 1.5, 'aprobado', NOW())
  `);

  await conn.execute(`INSERT INTO presupuesto_items (orden_id, tipo, descripcion, cantidad, precio_unitario, descuento, subtotal) VALUES
    (1, 'repuesto', 'Empaque de valvulas Toyota Corolla', 1, 45.00, 0, 45.00),
    (1, 'mano_obra', 'Reparacion de motor - cambio de empaque', 3, 60.00, 0, 180.00),
    (1, 'repuesto', 'Aceite motor 5W-30 x4L', 4, 14.50, 0, 58.00),
    (1, 'repuesto', 'Filtro de aceite', 1, 7.00, 0, 7.00),
    (3, 'repuesto', 'Pastillas freno delantero Brembo', 1, 42.00, 0, 42.00),
    (3, 'repuesto', 'Pastillas freno trasero Brembo', 1, 38.00, 0, 38.00),
    (3, 'mano_obra', 'Cambio de pastillas y ajuste', 1.5, 40.00, 0, 60.00),
    (3, 'repuesto', 'Aceite motor + filtro', 1, 21.00, 0, 21.00),
    (6, 'repuesto', 'Bateria Bosch 60Ah', 1, 120.00, 0, 120.00),
    (6, 'repuesto', 'Set bujias NGK iridium x4', 1, 34.00, 0, 34.00),
    (6, 'mano_obra', 'Instalacion y revision electrica', 0.5, 40.00, 0, 20.00)
  `);

  // Facturas y pagos
  await conn.execute(`INSERT INTO facturas (numero_factura, orden_id, cliente_id, subtotal, impuesto, total, estado, metodo_pago) VALUES
    ('FAC-2024-00001', 3, 3, 172.57, 22.43, 195.00, 'pagada', 'efectivo'),
    ('FAC-2024-00002', 6, 1, 148.67, 19.33, 168.00, 'pagada', 'transferencia')
  `);

  await conn.execute(`INSERT INTO pagos (factura_id, monto, metodo, referencia, usuario_id) VALUES
    (1, 195.00, 'efectivo', NULL, 1),
    (2, 168.00, 'transferencia', 'TRF-2024-001234', 1)
  `);

  // Historial estados
  await conn.execute(`INSERT INTO historial_estados (orden_id, estado_anterior, estado_nuevo, usuario_id, nota) VALUES
    (1, NULL, 'recibido', 1, 'Orden creada'),
    (1, 'recibido', 'diagnostico', 2, 'Iniciando diagnostico'),
    (1, 'diagnostico', 'en_reparacion', 2, 'Presupuesto aprobado por cliente'),
    (2, NULL, 'recibido', 1, 'Orden creada'),
    (2, 'recibido', 'diagnostico', 3, 'Conectando escaner OBD-II'),
    (3, NULL, 'recibido', 1, 'Orden creada'),
    (3, 'recibido', 'en_reparacion', 2, 'Trabajo iniciado'),
    (3, 'en_reparacion', 'terminado', 2, 'Trabajo completado'),
    (3, 'terminado', 'listo_recoger', 1, 'Factura generada, listo para entrega'),
    (4, NULL, 'recibido', 1, 'Orden creada'),
    (4, 'recibido', 'diagnostico', 4, 'Inspeccion iniciada'),
    (4, 'diagnostico', 'esperando_repuestos', 4, 'Amortiguadores pedidos a proveedor'),
    (5, NULL, 'recibido', 1, 'Orden creada'),
    (6, NULL, 'recibido', 1, 'Orden creada'),
    (6, 'recibido', 'en_reparacion', 3, 'Iniciado'),
    (6, 'en_reparacion', 'terminado', 3, 'Completado'),
    (6, 'terminado', 'listo_recoger', 1, 'Pago recibido, entregado')
  `);

  // Recordatorios
  await conn.execute(`INSERT INTO recordatorios (cliente_id, vehiculo_id, tipo, mensaje, canal, fecha_envio) VALUES
    (1, 1, 'aceite', 'Estimado Juan Carlos, su Toyota Corolla P-123456 esta proxima al cambio de aceite (5000km). Llame al 7890-1234 para agendar.', 'email', DATE_ADD(NOW(), INTERVAL 7 DAY)),
    (2, 3, 'revision', 'Estimada Maria Elena, le recordamos que su Honda CR-V P-345678 tiene revision programada el proximo mes.', 'email', DATE_ADD(NOW(), INTERVAL 20 DAY)),
    (3, 4, 'frenos', 'Estimado Roberto, sus frenos delanteros requieren revision. Lo hemos notado en la ultima visita.', 'email', DATE_ADD(NOW(), INTERVAL 3 DAY))
  `);

  console.log('  Datos de prueba insertados correctamente');
};

async function initializeDatabase() {
  const conn = await pool.getConnection();
  try {
    console.log('Conectando a MySQL Aiven...');
    for (const sql of TABLES) {
      await conn.execute(sql);
    }
    console.log('Tablas verificadas (' + TABLES.length + ')');
    await SEED(conn);
  } catch (err) {
    console.error('Error base de datos:', err.message);
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { pool, initializeDatabase };
