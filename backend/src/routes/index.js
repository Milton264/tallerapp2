const express = require('express');
const router = express.Router();
const { authMiddleware, requireRol } = require('../middleware/auth');
const auth = require('../controllers/authController');
const clientes = require('../controllers/clientesController');
const vehiculos = require('../controllers/vehiculosController');
const ordenes = require('../controllers/ordenesController');
const { inventario, proveedores, facturacion } = require('../controllers/otrosControllers');

// Auth
router.post('/auth/login', auth.login);
router.post('/auth/register', auth.register);
router.get('/auth/me', authMiddleware, auth.me);
router.post('/auth/codigos', authMiddleware, requireRol('admin'), auth.generarCodigo);
router.get('/auth/codigos', authMiddleware, requireRol('admin'), auth.listarCodigos);

// Clientes
router.get('/clientes', authMiddleware, clientes.listar);
router.get('/clientes/:id', authMiddleware, clientes.obtener);
router.post('/clientes', authMiddleware, requireRol('admin','tecnico'), clientes.crear);
router.put('/clientes/:id', authMiddleware, requireRol('admin','tecnico'), clientes.actualizar);
router.delete('/clientes/:id', authMiddleware, requireRol('admin'), clientes.eliminar);

// Vehiculos
router.get('/vehiculos', authMiddleware, vehiculos.listar);
router.get('/vehiculos/:id', authMiddleware, vehiculos.obtener);
router.post('/vehiculos', authMiddleware, requireRol('admin','tecnico'), vehiculos.crear);
router.put('/vehiculos/:id', authMiddleware, requireRol('admin','tecnico'), vehiculos.actualizar);

// Ordenes
router.get('/ordenes', authMiddleware, ordenes.listar);
router.get('/ordenes/:id', authMiddleware, ordenes.obtener);
router.post('/ordenes', authMiddleware, requireRol('admin','tecnico'), ordenes.crear);
router.patch('/ordenes/:id/estado', authMiddleware, requireRol('admin','tecnico'), ordenes.cambiarEstado);
router.post('/ordenes/:id/diagnostico', authMiddleware, requireRol('admin','tecnico'), ordenes.agregarDiagnostico);
router.post('/ordenes/:id/presupuesto', authMiddleware, requireRol('admin','tecnico'), ordenes.guardarPresupuesto);
router.patch('/ordenes/:id/presupuesto/decision', authMiddleware, ordenes.aprobarPresupuesto);
router.post('/ordenes/:id/fotos', authMiddleware, requireRol('admin','tecnico'), ordenes.agregarFotos);
router.post('/ordenes/:id/documentos', authMiddleware, requireRol('admin','tecnico'), ordenes.agregarDocumento);
router.post('/ordenes/:id/garantia', authMiddleware, requireRol('admin','tecnico'), ordenes.agregarGarantia);

// Inventario
router.get('/inventario/estadisticas', authMiddleware, inventario.estadisticas);
router.get('/inventario', authMiddleware, inventario.listar);
router.get('/inventario/:id', authMiddleware, inventario.obtener);
router.post('/inventario', authMiddleware, requireRol('admin'), inventario.crear);
router.put('/inventario/:id', authMiddleware, requireRol('admin'), inventario.actualizar);
router.post('/inventario/:id/stock', authMiddleware, requireRol('admin','tecnico'), inventario.ajustarStock);

// Proveedores
router.get('/proveedores', authMiddleware, proveedores.listar);
router.post('/proveedores', authMiddleware, requireRol('admin'), proveedores.crear);

// Facturacion
router.get('/facturas', authMiddleware, requireRol('admin'), facturacion.listar);
router.post('/facturas', authMiddleware, requireRol('admin'), facturacion.crear);
router.post('/facturas/:id/pago', authMiddleware, requireRol('admin'), facturacion.registrarPago);
router.get('/dashboard', authMiddleware, requireRol('admin'), facturacion.dashboard);

// Tecnicos
router.get('/tecnicos', authMiddleware, async (req, res) => {
  const { pool } = require('../config/database');
  const [rows] = await pool.execute(`SELECT u.id, u.nombre, u.especialidad, u.foto, u.email, u.telefono,
    COUNT(CASE WHEN o.estado NOT IN ('entregado','cancelado') THEN 1 END) as trabajos_activos,
    COUNT(o.id) as total_trabajos
    FROM usuarios u LEFT JOIN ordenes_trabajo o ON o.tecnico_id=u.id
    WHERE u.rol='tecnico' AND u.activo=1 GROUP BY u.id ORDER BY total_trabajos DESC`);
  res.json(rows);
});

// Usuarios (admin)
router.get('/usuarios', authMiddleware, requireRol('admin'), async (req, res) => {
  const { pool } = require('../config/database');
  const [rows] = await pool.execute('SELECT id, nombre, email, rol, especialidad, telefono, activo, creado_en FROM usuarios ORDER BY rol, nombre');
  res.json(rows);
});
router.patch('/usuarios/:id/toggle', authMiddleware, requireRol('admin'), async (req, res) => {
  const { pool } = require('../config/database');
  await pool.execute('UPDATE usuarios SET activo=NOT activo WHERE id=?', [req.params.id]);
  res.json({ ok: true });
});

// Recordatorios
router.get('/recordatorios', authMiddleware, async (req, res) => {
  const { pool } = require('../config/database');
  const { cliente_id } = req.query;
  let sql = 'SELECT r.*, c.nombre as cliente, c.telefono, v.marca, v.modelo, v.placa FROM recordatorios r JOIN clientes c ON r.cliente_id=c.id JOIN vehiculos v ON r.vehiculo_id=v.id WHERE 1=1';
  const params = [];
  if (cliente_id) { sql += ' AND r.cliente_id=?'; params.push(cliente_id); }
  sql += ' ORDER BY r.fecha_envio ASC';
  const [rows] = await pool.execute(sql, params);
  res.json(rows);
});
router.post('/recordatorios', authMiddleware, requireRol('admin','tecnico'), async (req, res) => {
  const { pool } = require('../config/database');
  const { cliente_id, vehiculo_id, tipo, mensaje, canal, fecha_envio } = req.body;
  const [r] = await pool.execute('INSERT INTO recordatorios (cliente_id, vehiculo_id, tipo, mensaje, canal, fecha_envio) VALUES (?,?,?,?,?,?)', [cliente_id, vehiculo_id, tipo, mensaje, canal, fecha_envio]);
  res.status(201).json({ id: r.insertId });
});

// Mis ordenes (para usuario cliente)
router.get('/mis-ordenes', authMiddleware, async (req, res) => {
  const { pool } = require('../config/database');
  // El usuario ve sus ordenes por email coincidiendo con cliente
  const [clientes] = await pool.execute('SELECT id FROM clientes WHERE email=?', [req.user.email]);
  if (!clientes.length) return res.json([]);
  const [rows] = await pool.execute(`SELECT o.*, v.marca, v.modelo, v.placa, v.color, p.total as pres_total, p.estado as pres_estado
    FROM ordenes_trabajo o JOIN vehiculos v ON o.vehiculo_id=v.id
    LEFT JOIN presupuestos p ON p.orden_id=o.id
    WHERE o.cliente_id=? ORDER BY o.creado_en DESC`, [clientes[0].id]);
  res.json(rows);
});

router.get('/mi-perfil-cliente', authMiddleware, async (req, res) => {
  const { pool } = require('../config/database');
  const [c] = await pool.execute('SELECT * FROM clientes WHERE email=?', [req.user.email]);
  if (!c.length) return res.json(null);
  const [vehiculos] = await pool.execute('SELECT * FROM vehiculos WHERE cliente_id=? AND activo=1', [c[0].id]);
  res.json({ ...c[0], vehiculos });
});

module.exports = router;
