const { pool } = require('../config/database');

const listar = async (req, res) => {
  try {
    const { cliente_id, q } = req.query;
    let sql = 'SELECT v.*, c.nombre as cliente_nombre, c.telefono as cliente_tel FROM vehiculos v JOIN clientes c ON v.cliente_id=c.id WHERE v.activo=1';
    const params = [];
    if (cliente_id) { sql += ' AND v.cliente_id=?'; params.push(cliente_id); }
    if (q) { sql += ' AND (v.placa LIKE ? OR v.marca LIKE ? OR v.modelo LIKE ?)'; params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
    sql += ' ORDER BY v.creado_en DESC';
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const obtener = async (req, res) => {
  try {
    const [v] = await pool.execute('SELECT v.*, c.nombre as cliente_nombre FROM vehiculos v JOIN clientes c ON v.cliente_id=c.id WHERE v.id=?', [req.params.id]);
    if (!v.length) return res.status(404).json({ error: 'No encontrado' });
    const [historial] = await pool.execute('SELECT o.*, GROUP_CONCAT(d.problema SEPARATOR " | ") as diagnosticos FROM ordenes_trabajo o LEFT JOIN diagnosticos d ON d.orden_id=o.id WHERE o.vehiculo_id=? GROUP BY o.id ORDER BY o.creado_en DESC', [req.params.id]);
    res.json({ ...v[0], historial });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const crear = async (req, res) => {
  try {
    const { cliente_id, marca, modelo, anio, placa, vin, color, kilometraje, tipo } = req.body;
    const [r] = await pool.execute('INSERT INTO vehiculos (cliente_id, marca, modelo, anio, placa, vin, color, kilometraje, tipo) VALUES (?,?,?,?,?,?,?,?,?)', [cliente_id, marca, modelo, anio, placa.toUpperCase(), vin, color, kilometraje, tipo || 'sedan']);
    res.status(201).json({ id: r.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const actualizar = async (req, res) => {
  try {
    const { marca, modelo, anio, placa, vin, color, kilometraje, tipo } = req.body;
    await pool.execute('UPDATE vehiculos SET marca=?,modelo=?,anio=?,placa=?,vin=?,color=?,kilometraje=?,tipo=? WHERE id=?', [marca, modelo, anio, placa, vin, color, kilometraje, tipo, req.params.id]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

module.exports = { listar, obtener, crear, actualizar };
