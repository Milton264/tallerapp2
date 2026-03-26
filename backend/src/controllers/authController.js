const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

const CODIGOS_FIJOS = {
  admin:   process.env.CODIGO_ADMIN   || 'ADMIN-MASTER-2024',
  tecnico: process.env.CODIGO_TECNICO || 'TALLER-TEC-PRO',
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email y contrasena requeridos' });
    const [rows] = await pool.execute('SELECT * FROM usuarios WHERE email = ? AND activo = 1', [email]);
    if (!rows.length) return res.status(401).json({ error: 'Credenciales incorrectas' });
    const u = rows[0];
    if (!await bcrypt.compare(password, u.password)) return res.status(401).json({ error: 'Credenciales incorrectas' });
    const token = jwt.sign({ id: u.id, nombre: u.nombre, email: u.email, rol: u.rol }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, usuario: { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol, especialidad: u.especialidad, foto: u.foto } });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const register = async (req, res) => {
  try {
    const { nombre, email, password, rol, especialidad, telefono, codigo_invitacion } = req.body;
    if (!nombre || !email || !password) return res.status(400).json({ error: 'Nombre, email y contrasena requeridos' });
    const rolFinal = rol || 'usuario';
    const [conteo] = await pool.execute('SELECT COUNT(*) as total FROM usuarios');
    if (conteo[0].total === 0) {
      const hash = await bcrypt.hash(password, 12);
      const [r] = await pool.execute('INSERT INTO usuarios (nombre, email, password, rol, telefono) VALUES (?,?,?,?,?)', [nombre, email, hash, 'admin', telefono || null]);
      return res.status(201).json({ id: r.insertId, mensaje: 'Primer usuario creado como Administrador', rol: 'admin' });
    }
    if (rolFinal === 'admin' || rolFinal === 'tecnico') {
      if (!codigo_invitacion) return res.status(403).json({ error: `Rol "${rolFinal}" requiere codigo de invitacion` });
      const [codigos] = await pool.execute('SELECT * FROM codigos_invitacion WHERE codigo = ? AND rol = ? AND usado = 0 AND (expira_en IS NULL OR expira_en > NOW())', [codigo_invitacion, rolFinal]);
      if (!codigos.length && CODIGOS_FIJOS[rolFinal] !== codigo_invitacion) return res.status(403).json({ error: 'Codigo de invitacion invalido o expirado' });
      if (codigos.length) await pool.execute('UPDATE codigos_invitacion SET usado=1, usado_en=NOW(), usado_por_email=? WHERE id=?', [email, codigos[0].id]);
    }
    const hash = await bcrypt.hash(password, 12);
    const [r] = await pool.execute('INSERT INTO usuarios (nombre, email, password, rol, especialidad, telefono) VALUES (?,?,?,?,?,?)', [nombre, email, hash, rolFinal, especialidad || null, telefono || null]);
    res.status(201).json({ id: r.insertId, mensaje: 'Cuenta creada exitosamente', rol: rolFinal });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Este email ya esta registrado' });
    res.status(500).json({ error: err.message });
  }
};

const me = async (req, res) => {
  const [rows] = await pool.execute('SELECT id, nombre, email, rol, especialidad, foto, telefono FROM usuarios WHERE id = ?', [req.user.id]);
  res.json(rows[0] || {});
};

const generarCodigo = async (req, res) => {
  try {
    const { rol, expira_horas } = req.body;
    if (!['tecnico', 'admin', 'usuario'].includes(rol)) return res.status(400).json({ error: 'Rol invalido' });
    const codigo = `INV-${rol.toUpperCase()}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const expira = expira_horas ? new Date(Date.now() + expira_horas * 3600000) : null;
    await pool.execute('INSERT INTO codigos_invitacion (codigo, rol, generado_por, expira_en) VALUES (?,?,?,?)', [codigo, rol, req.user.id, expira]);
    res.json({ codigo, rol, expira_en: expira });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

const listarCodigos = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT c.*, u.nombre as generado_por_nombre FROM codigos_invitacion c LEFT JOIN usuarios u ON c.generado_por = u.id ORDER BY c.creado_en DESC LIMIT 50');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

module.exports = { login, register, me, generarCodigo, listarCodigos };
