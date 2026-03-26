import axios from 'axios'

const api = axios.create({ baseURL: '/api', timeout: 30000 })

api.interceptors.request.use(cfg => {
  const t = localStorage.getItem('token')
  if (t) cfg.headers.Authorization = `Bearer ${t}`
  return cfg
})

api.interceptors.response.use(r => r.data, err => {
  if (err.response?.status === 401) { localStorage.removeItem('token'); localStorage.removeItem('usuario'); window.location.href = '/login' }
  return Promise.reject(err.response?.data || err)
})

export default api
export const authAPI       = { login: d => api.post('/auth/login', d), me: () => api.get('/auth/me'), register: d => api.post('/auth/register', d) }
export const clientesAPI   = { listar: q => api.get('/clientes', {params:q}), obtener: id => api.get(`/clientes/${id}`), crear: d => api.post('/clientes', d), actualizar: (id,d) => api.put(`/clientes/${id}`, d) }
export const vehiculosAPI  = { listar: q => api.get('/vehiculos', {params:q}), obtener: id => api.get(`/vehiculos/${id}`), crear: d => api.post('/vehiculos', d), actualizar: (id,d) => api.put(`/vehiculos/${id}`, d) }
export const ordenesAPI    = {
  listar: q => api.get('/ordenes', {params:q}),
  obtener: id => api.get(`/ordenes/${id}`),
  crear: d => api.post('/ordenes', d),
  cambiarEstado: (id,d) => api.patch(`/ordenes/${id}/estado`, d),
  agregarDiagnostico: (id,d) => api.post(`/ordenes/${id}/diagnostico`, d),
  guardarPresupuesto: (id,d) => api.post(`/ordenes/${id}/presupuesto`, d),
  aprobarPresupuesto: (id,d) => api.patch(`/ordenes/${id}/presupuesto/decision`, d),
  agregarFotos: (id,d) => api.post(`/ordenes/${id}/fotos`, d),
  agregarDocumento: (id,d) => api.post(`/ordenes/${id}/documentos`, d),
  agregarGarantia: (id,d) => api.post(`/ordenes/${id}/garantia`, d),
  misOrdenes: () => api.get('/mis-ordenes'),
  miPerfil: () => api.get('/mi-perfil-cliente'),
}
export const inventarioAPI = { listar: q => api.get('/inventario',{params:q}), estadisticas: () => api.get('/inventario/estadisticas'), obtener: id => api.get(`/inventario/${id}`), crear: d => api.post('/inventario',d), actualizar: (id,d) => api.put(`/inventario/${id}`,d), ajustarStock: (id,d) => api.post(`/inventario/${id}/stock`,d) }
export const proveedoresAPI = { listar: () => api.get('/proveedores'), crear: d => api.post('/proveedores',d) }
export const facturacionAPI = { listar: q => api.get('/facturas',{params:q}), crear: d => api.post('/facturas',d), registrarPago: (id,d) => api.post(`/facturas/${id}/pago`,d), dashboard: () => api.get('/dashboard') }
export const tecnicosAPI    = { listar: () => api.get('/tecnicos') }
export const recordatoriosAPI = { listar: q => api.get('/recordatorios',{params:q}), crear: d => api.post('/recordatorios',d) }
