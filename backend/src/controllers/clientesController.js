const { pool } = require('../config/database');

const listar = async (req, res) => {
  try {
    const { q } = req.query;
    let sql = 'SELECT c.*, COUNT(v.id) as total_vehiculos FROM clientes c LEFT JOIN vehiculos v ON v.cliente_id = c.id AND v.activo=1 WHERE c.activo=1';
    const params = [];
    if (q) { sql += ' AND (c.nombre LIKE ? OR c.telefono LIKE ? OR c.email LIKE ?)'; params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
    sql += ' GROUP BY c.id ORDER BY c.nombre';
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const obtener = async (req, res) => {
  try {
    const [c] = await pool.execute('SELECT * FROM clientes WHERE id=? AND activo=1', [req.params.id]);
    if (!c.length) return res.status(404).json({ error: 'No encontrado' });
    const [vehiculos] = await pool.execute('SELECT * FROM vehiculos WHERE cliente_id=? AND activo=1', [req.params.id]);
    const [ordenes] = await pool.execute('SELECT o.*, v.marca, v.modelo, v.placa FROM ordenes_trabajo o JOIN vehiculos v ON o.vehiculo_id=v.id WHERE o.cliente_id=? ORDER BY o.creado_en DESC LIMIT 10', [req.params.id]);
    res.json({ ...c[0], vehiculos, ordenes });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const crear = async (req, res) => {
  try {
    const { nombre, email, telefono, dui, nit, direccion } = req.body;
    const [r] = await pool.execute('INSERT INTO clientes (nombre, email, telefono, dui, nit, direccion) VALUES (?,?,?,?,?,?)', [nombre, email, telefono, dui, nit, direccion]);
    res.status(201).json({ id: r.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const actualizar = async (req, res) => {
  try {
    const { nombre, email, telefono, dui, nit, direccion } = req.body;
    await pool.execute('UPDATE clientes SET nombre=?,email=?,telefono=?,dui=?,nit=?,direccion=? WHERE id=?', [nombre, email, telefono, dui, nit, direccion, req.params.id]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const eliminar = async (req, res) => {
  try { await pool.execute('UPDATE clientes SET activo=0 WHERE id=?', [req.params.id]); res.json({ ok: true }); }
  catch (err) { res.status(500).json({ error: err.message }); }
};

module.exports = { listar, obtener, crear, actualizar, eliminar };
