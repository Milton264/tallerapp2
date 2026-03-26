// ============ INVENTARIO ============
const { pool } = require('../config/database');

const inventario = {
  listar: async (req, res) => {
    try {
      const { q, stock_bajo } = req.query;
      let sql = 'SELECT i.*, p.nombre as proveedor_nombre FROM inventario i LEFT JOIN proveedores p ON i.proveedor_id=p.id WHERE i.activo=1';
      const params = [];
      if (q) { sql += ' AND (i.nombre LIKE ? OR i.codigo LIKE ? OR i.marca LIKE ?)'; params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
      if (stock_bajo === '1') sql += ' AND i.stock <= i.stock_minimo';
      sql += ' ORDER BY i.nombre';
      const [rows] = await pool.execute(sql, params);
      res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  estadisticas: async (req, res) => {
    try {
      const [t] = await pool.execute('SELECT COUNT(*) as total, SUM(stock*precio_costo) as valor FROM inventario WHERE activo=1');
      const [c] = await pool.execute('SELECT COUNT(*) as total FROM inventario WHERE activo=1 AND stock<=stock_minimo');
      const [s] = await pool.execute('SELECT COUNT(*) as total FROM inventario WHERE activo=1 AND stock=0');
      res.json({ total: t[0].total, valor_total: t[0].valor, criticos: c[0].total, sin_stock: s[0].total });
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  obtener: async (req, res) => {
    try {
      const [i] = await pool.execute('SELECT i.*, p.nombre as proveedor_nombre FROM inventario i LEFT JOIN proveedores p ON i.proveedor_id=p.id WHERE i.id=?', [req.params.id]);
      if (!i.length) return res.status(404).json({ error: 'No encontrado' });
      const [mov] = await pool.execute('SELECT m.*, u.nombre as usuario FROM movimientos_inventario m LEFT JOIN usuarios u ON m.usuario_id=u.id WHERE m.inventario_id=? ORDER BY m.creado_en DESC LIMIT 30', [req.params.id]);
      res.json({ ...i[0], movimientos: mov });
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  crear: async (req, res) => {
    try {
      const { codigo, nombre, descripcion, categoria, marca, stock, stock_minimo, precio_costo, precio_venta, proveedor_id } = req.body;
      const [r] = await pool.execute('INSERT INTO inventario (codigo, nombre, descripcion, categoria, marca, stock, stock_minimo, precio_costo, precio_venta, proveedor_id) VALUES (?,?,?,?,?,?,?,?,?,?)',
        [codigo, nombre, descripcion, categoria, marca, stock||0, stock_minimo||5, precio_costo, precio_venta, proveedor_id||null]);
      res.status(201).json({ id: r.insertId });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Codigo ya existe' });
      res.status(500).json({ error: err.message });
    }
  },
  actualizar: async (req, res) => {
    try {
      const { nombre, descripcion, categoria, marca, stock_minimo, precio_costo, precio_venta, proveedor_id } = req.body;
      await pool.execute('UPDATE inventario SET nombre=?,descripcion=?,categoria=?,marca=?,stock_minimo=?,precio_costo=?,precio_venta=?,proveedor_id=? WHERE id=?',
        [nombre, descripcion, categoria, marca, stock_minimo, precio_costo, precio_venta, proveedor_id||null, req.params.id]);
      res.json({ ok: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  ajustarStock: async (req, res) => {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const { tipo, cantidad, motivo } = req.body;
      const [items] = await conn.execute('SELECT * FROM inventario WHERE id=?', [req.params.id]);
      if (!items.length) return res.status(404).json({ error: 'No encontrado' });
      let nuevo = items[0].stock;
      if (tipo === 'entrada') nuevo += cantidad;
      else if (tipo === 'salida') { if (nuevo < cantidad) { await conn.rollback(); return res.status(400).json({ error: 'Stock insuficiente' }); } nuevo -= cantidad; }
      else nuevo = cantidad;
      await conn.execute('UPDATE inventario SET stock=? WHERE id=?', [nuevo, req.params.id]);
      await conn.execute('INSERT INTO movimientos_inventario (inventario_id, usuario_id, tipo, cantidad, motivo) VALUES (?,?,?,?,?)', [req.params.id, req.user.id, tipo, cantidad, motivo]);
      await conn.commit();
      res.json({ stock: nuevo });
    } catch (err) { await conn.rollback(); res.status(500).json({ error: err.message }); }
    finally { conn.release(); }
  }
};

// ============ PROVEEDORES ============
const proveedores = {
  listar: async (req, res) => {
    try {
      const [rows] = await pool.execute('SELECT p.*, COUNT(i.id) as total_productos FROM proveedores p LEFT JOIN inventario i ON i.proveedor_id=p.id AND i.activo=1 WHERE p.activo=1 GROUP BY p.id ORDER BY p.nombre');
      res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  crear: async (req, res) => {
    try {
      const { nombre, contacto, telefono, email, direccion, tiempo_entrega_dias } = req.body;
      const [r] = await pool.execute('INSERT INTO proveedores (nombre, contacto, telefono, email, direccion, tiempo_entrega_dias) VALUES (?,?,?,?,?,?)', [nombre, contacto, telefono, email, direccion, tiempo_entrega_dias||1]);
      res.status(201).json({ id: r.insertId });
    } catch (err) { res.status(500).json({ error: err.message }); }
  }
};

// ============ FACTURACION ============
const genNumFactura = async () => {
  const [r] = await pool.execute("SELECT COUNT(*) as c FROM facturas WHERE YEAR(creado_en)=YEAR(NOW())");
  return `FAC-${new Date().getFullYear()}-${String(r[0].c+1).padStart(5,'0')}`;
};

const facturacion = {
  listar: async (req, res) => {
    try {
      const { estado } = req.query;
      let sql = 'SELECT f.*, c.nombre as cliente_nombre, o.numero_orden FROM facturas f JOIN clientes c ON f.cliente_id=c.id JOIN ordenes_trabajo o ON f.orden_id=o.id WHERE 1=1';
      const params = [];
      if (estado) { sql += ' AND f.estado=?'; params.push(estado); }
      sql += ' ORDER BY f.creado_en DESC';
      const [rows] = await pool.execute(sql, params);
      res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
  },
  crear: async (req, res) => {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const { orden_id, metodo_pago, notas } = req.body;
      const [pres] = await conn.execute('SELECT * FROM presupuestos WHERE orden_id=?', [orden_id]);
      if (!pres.length) return res.status(400).json({ error: 'Sin presupuesto aprobado' });
      const [orden] = await conn.execute('SELECT cliente_id FROM ordenes_trabajo WHERE id=?', [orden_id]);
      const numero = await genNumFactura();
      const [r] = await conn.execute('INSERT INTO facturas (numero_factura, orden_id, cliente_id, subtotal, impuesto, total, metodo_pago, notas) VALUES (?,?,?,?,?,?,?,?)',
        [numero, orden_id, orden[0].cliente_id, pres[0].subtotal, pres[0].impuesto, pres[0].total, metodo_pago, notas]);
      await conn.execute("UPDATE ordenes_trabajo SET estado='terminado' WHERE id=?", [orden_id]);
      await conn.commit();
      res.status(201).json({ id: r.insertId, numero_factura: numero });
    } catch (err) { await conn.rollback(); res.status(500).json({ error: err.message }); }
    finally { conn.release(); }
  },
  registrarPago: async (req, res) => {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const { monto, metodo, referencia } = req.body;
      const [f] = await conn.execute('SELECT * FROM facturas WHERE id=?', [req.params.id]);
      if (!f.length) return res.status(404).json({ error: 'No encontrada' });
      await conn.execute('INSERT INTO pagos (factura_id, monto, metodo, referencia, usuario_id) VALUES (?,?,?,?,?)', [req.params.id, monto, metodo, referencia||null, req.user.id]);
      const [pagados] = await conn.execute('SELECT SUM(monto) as total FROM pagos WHERE factura_id=?', [req.params.id]);
      const totalPagado = pagados[0].total || 0;
      const estado = totalPagado >= f[0].total ? 'pagada' : 'parcial';
      await conn.execute('UPDATE facturas SET estado=? WHERE id=?', [estado, req.params.id]);
      if (estado === 'pagada') await conn.execute("UPDATE ordenes_trabajo SET estado='listo_recoger' WHERE id=?", [f[0].orden_id]);
      await conn.commit();
      res.json({ estado, total_pagado: totalPagado });
    } catch (err) { await conn.rollback(); res.status(500).json({ error: err.message }); }
    finally { conn.release(); }
  },
  dashboard: async (req, res) => {
    try {
      const [hoy] = await pool.execute("SELECT COALESCE(SUM(monto),0) as ingresos, COUNT(DISTINCT factura_id) as transacciones FROM pagos WHERE DATE(creado_en)=CURDATE()");
      const [semana] = await pool.execute("SELECT COALESCE(SUM(monto),0) as ingresos FROM pagos WHERE creado_en>=DATE_SUB(NOW(),INTERVAL 7 DAY)");
      const [mes] = await pool.execute("SELECT COALESCE(SUM(monto),0) as ingresos FROM pagos WHERE MONTH(creado_en)=MONTH(NOW()) AND YEAR(creado_en)=YEAR(NOW())");
      const [pendientes] = await pool.execute("SELECT COUNT(*) as total, COALESCE(SUM(total),0) as monto FROM facturas WHERE estado IN ('pendiente','parcial')");
      const [porEstado] = await pool.execute("SELECT estado, COUNT(*) as total FROM ordenes_trabajo GROUP BY estado");
      const [topTecnicos] = await pool.execute("SELECT u.nombre, COUNT(o.id) as trabajos, COALESCE(SUM(f.total),0) as facturado FROM usuarios u JOIN ordenes_trabajo o ON o.tecnico_id=u.id LEFT JOIN facturas f ON f.orden_id=o.id WHERE u.rol='tecnico' GROUP BY u.id ORDER BY trabajos DESC LIMIT 5");
      const [porDia] = await pool.execute("SELECT DATE(p.creado_en) as dia, SUM(p.monto) as total FROM pagos p WHERE p.creado_en>=DATE_SUB(NOW(),INTERVAL 30 DAY) GROUP BY DATE(p.creado_en) ORDER BY dia");
      res.json({ hoy: hoy[0], semana: semana[0].ingresos, mes: mes[0].ingresos, pendientes: pendientes[0], por_estado: porEstado, top_tecnicos: topTecnicos, por_dia: porDia });
    } catch (err) { res.status(500).json({ error: err.message }); }
  }
};

module.exports = { inventario, proveedores, facturacion };
