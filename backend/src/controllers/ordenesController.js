const { pool } = require('../config/database');

const generarNumeroOrden = () => {
  const d = new Date();
  return `OT-${String(d.getFullYear()).slice(-2)}${String(d.getMonth()+1).padStart(2,'0')}-${Math.floor(Math.random()*9000)+1000}`;
};

const listar = async (req, res) => {
  try {
    const { estado, tecnico_id, cliente_id } = req.query;
    let sql = `SELECT o.*, v.marca, v.modelo, v.placa, v.color, c.nombre as cliente_nombre, c.telefono as cliente_tel,
               u.nombre as tecnico_nombre, p.estado as pres_estado, p.total as pres_total
               FROM ordenes_trabajo o JOIN vehiculos v ON o.vehiculo_id=v.id JOIN clientes c ON o.cliente_id=c.id
               LEFT JOIN usuarios u ON o.tecnico_id=u.id LEFT JOIN presupuestos p ON p.orden_id=o.id WHERE 1=1`;
    const params = [];
    if (estado) { sql += ' AND o.estado=?'; params.push(estado); }
    if (tecnico_id) { sql += ' AND o.tecnico_id=?'; params.push(tecnico_id); }
    if (cliente_id) { sql += ' AND o.cliente_id=?'; params.push(cliente_id); }
    sql += ' ORDER BY o.creado_en DESC';
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const obtener = async (req, res) => {
  try {
    const [o] = await pool.execute(`SELECT o.*, v.marca, v.modelo, v.placa, v.vin, v.color, v.tipo as v_tipo, v.kilometraje as v_km,
      c.nombre as cliente_nombre, c.telefono as cliente_tel, c.email as cliente_email,
      u.nombre as tecnico_nombre, cr.nombre as creado_por_nombre
      FROM ordenes_trabajo o JOIN vehiculos v ON o.vehiculo_id=v.id JOIN clientes c ON o.cliente_id=c.id
      LEFT JOIN usuarios u ON o.tecnico_id=u.id LEFT JOIN usuarios cr ON o.creado_por=cr.id WHERE o.id=?`, [req.params.id]);
    if (!o.length) return res.status(404).json({ error: 'No encontrada' });
    const [fotos] = await pool.execute('SELECT * FROM fotos_vehiculo WHERE orden_id=?', [req.params.id]);
    const [checklist] = await pool.execute('SELECT * FROM checklist_entrada WHERE orden_id=?', [req.params.id]);
    const [diagnosticos] = await pool.execute('SELECT d.*, u.nombre as tecnico FROM diagnosticos d LEFT JOIN usuarios u ON d.tecnico_id=u.id WHERE d.orden_id=? ORDER BY d.creado_en ASC', [req.params.id]);
    const [pres] = await pool.execute('SELECT * FROM presupuestos WHERE orden_id=?', [req.params.id]);
    const [items] = await pool.execute('SELECT * FROM presupuesto_items WHERE orden_id=?', [req.params.id]);
    const [historial] = await pool.execute('SELECT h.*, u.nombre as usuario FROM historial_estados h LEFT JOIN usuarios u ON h.usuario_id=u.id WHERE h.orden_id=? ORDER BY h.creado_en ASC', [req.params.id]);
    const [docs] = await pool.execute('SELECT * FROM documentos_legales WHERE orden_id=?', [req.params.id]);
    res.json({ ...o[0], fotos, checklist, diagnosticos, presupuesto: pres[0]||null, items_presupuesto: items, historial, documentos: docs });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const crear = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { vehiculo_id, cliente_id, nivel_combustible, kilometraje_entrada, observaciones_entrada, fecha_prometida, prioridad, checklist } = req.body;
    const numero = generarNumeroOrden();
    const [r] = await conn.execute('INSERT INTO ordenes_trabajo (numero_orden, vehiculo_id, cliente_id, creado_por, nivel_combustible, kilometraje_entrada, observaciones_entrada, fecha_prometida, prioridad) VALUES (?,?,?,?,?,?,?,?,?)',
      [numero, vehiculo_id, cliente_id, req.user.id, nivel_combustible||0, kilometraje_entrada, observaciones_entrada, fecha_prometida||null, prioridad||'normal']);
    const id = r.insertId;
    if (checklist?.length) {
      for (const item of checklist) await conn.execute('INSERT INTO checklist_entrada (orden_id, item, estado, observacion) VALUES (?,?,?,?)', [id, item.item, item.estado||'ok', item.observacion||null]);
    }
    await conn.execute('INSERT INTO historial_estados (orden_id, estado_nuevo, usuario_id, nota) VALUES (?,?,?,?)', [id, 'recibido', req.user.id, 'Orden creada']);
    await conn.commit();
    res.status(201).json({ id, numero_orden: numero });
  } catch (err) { await conn.rollback(); res.status(500).json({ error: err.message }); }
  finally { conn.release(); }
};

const cambiarEstado = async (req, res) => {
  try {
    const { estado, nota, tecnico_id } = req.body;
    const [actual] = await pool.execute('SELECT estado FROM ordenes_trabajo WHERE id=?', [req.params.id]);
    if (!actual.length) return res.status(404).json({ error: 'No encontrada' });
    let sql = 'UPDATE ordenes_trabajo SET estado=?';
    const params = [estado];
    if (tecnico_id) { sql += ', tecnico_id=?'; params.push(tecnico_id); }
    sql += ' WHERE id=?'; params.push(req.params.id);
    await pool.execute(sql, params);
    await pool.execute('INSERT INTO historial_estados (orden_id, estado_anterior, estado_nuevo, usuario_id, nota) VALUES (?,?,?,?,?)', [req.params.id, actual[0].estado, estado, req.user.id, nota||null]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const agregarDiagnostico = async (req, res) => {
  try {
    const { sistema, problema, gravedad, recomendacion } = req.body;
    const [r] = await pool.execute('INSERT INTO diagnosticos (orden_id, tecnico_id, sistema, problema, gravedad, recomendacion) VALUES (?,?,?,?,?,?)', [req.params.id, req.user.id, sistema, problema, gravedad, recomendacion]);
    res.status(201).json({ id: r.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const guardarPresupuesto = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { items, tiempo_estimado_horas, observaciones } = req.body;
    const id = req.params.id;
    await conn.execute('DELETE FROM presupuesto_items WHERE orden_id=?', [id]);
    let subtotal = 0;
    for (const item of items) {
      const sub = item.cantidad * item.precio_unitario * (1 - (item.descuento||0)/100);
      subtotal += sub;
      await conn.execute('INSERT INTO presupuesto_items (orden_id, tipo, descripcion, inventario_id, cantidad, precio_unitario, descuento, subtotal) VALUES (?,?,?,?,?,?,?,?)',
        [id, item.tipo, item.descripcion, item.inventario_id||null, item.cantidad, item.precio_unitario, item.descuento||0, sub]);
      if (item.inventario_id) {
        await conn.execute('UPDATE inventario SET stock=stock-? WHERE id=? AND stock>=?', [item.cantidad, item.inventario_id, item.cantidad]);
        await conn.execute('INSERT INTO movimientos_inventario (inventario_id, orden_id, usuario_id, tipo, cantidad, precio_unitario, motivo) VALUES (?,?,?,?,?,?,?)',
          [item.inventario_id, id, req.user.id, 'salida', item.cantidad, item.precio_unitario, 'Orden '+id]);
      }
    }
    const iva = subtotal * 0.13;
    const total = subtotal + iva;
    await conn.execute(`INSERT INTO presupuestos (orden_id, subtotal, impuesto, total, tiempo_estimado_horas, observaciones, estado) VALUES (?,?,?,?,?,?,'pendiente')
      ON DUPLICATE KEY UPDATE subtotal=?, impuesto=?, total=?, tiempo_estimado_horas=?, observaciones=?, estado='pendiente'`,
      [id, subtotal, iva, total, tiempo_estimado_horas||0, observaciones, subtotal, iva, total, tiempo_estimado_horas||0, observaciones]);
    await conn.execute('UPDATE ordenes_trabajo SET total_estimado=? WHERE id=?', [total, id]);
    await conn.commit();
    res.json({ subtotal, iva, total });
  } catch (err) { await conn.rollback(); res.status(500).json({ error: err.message }); }
  finally { conn.release(); }
};

const aprobarPresupuesto = async (req, res) => {
  try {
    const { decision } = req.body;
    await pool.execute('UPDATE presupuestos SET estado=?, aprobado_en=NOW() WHERE orden_id=?', [decision, req.params.id]);
    if (decision === 'aprobado') await pool.execute("UPDATE ordenes_trabajo SET estado='en_reparacion' WHERE id=?", [req.params.id]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const agregarFotos = async (req, res) => {
  try {
    const { fotos } = req.body;
    const ids = [];
    for (const f of fotos) {
      const [r] = await pool.execute('INSERT INTO fotos_vehiculo (orden_id, url, tipo, descripcion) VALUES (?,?,?,?)', [req.params.id, f.url, f.tipo||'otro', f.descripcion||null]);
      ids.push(r.insertId);
    }
    res.status(201).json({ ids });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const agregarDocumento = async (req, res) => {
  try {
    const { tipo, contenido, firma_cliente } = req.body;
    const [r] = await pool.execute('INSERT INTO documentos_legales (orden_id, tipo, contenido, firma_cliente, firmado_en) VALUES (?,?,?,?,?)',
      [req.params.id, tipo, contenido, firma_cliente||null, firma_cliente ? new Date() : null]);
    res.status(201).json({ id: r.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const agregarGarantia = async (req, res) => {
  try {
    const { descripcion, fecha_inicio, fecha_fin } = req.body;
    const [r] = await pool.execute('INSERT INTO garantias (orden_id, descripcion, fecha_inicio, fecha_fin) VALUES (?,?,?,?)', [req.params.id, descripcion, fecha_inicio, fecha_fin]);
    res.status(201).json({ id: r.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

module.exports = { listar, obtener, crear, cambiarEstado, agregarDiagnostico, guardarPresupuesto, aprobarPresupuesto, agregarFotos, agregarDocumento, agregarGarantia };
