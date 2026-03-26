import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  { path: '/login', component: () => import('@/views/LoginView.vue'), meta: { guest: true } },

  // Admin layout
  {
    path: '/',
    component: () => import('@/views/layouts/AdminLayout.vue'),
    meta: { requiresAuth: true, roles: ['admin'] },
    children: [
      { path: '', redirect: '/dashboard' },
      { path: 'dashboard',    component: () => import('@/views/admin/DashboardView.vue') },
      { path: 'recepcion',    component: () => import('@/views/admin/RecepcionView.vue') },
      { path: 'ordenes',      component: () => import('@/views/admin/OrdenesView.vue') },
      { path: 'ordenes/:id',  component: () => import('@/views/admin/OrdenDetalleView.vue') },
      { path: 'clientes',     component: () => import('@/views/admin/ClientesView.vue') },
      { path: 'vehiculos',    component: () => import('@/views/admin/VehiculosView.vue') },
      { path: 'inventario',   component: () => import('@/views/admin/InventarioView.vue') },
      { path: 'proveedores',  component: () => import('@/views/admin/ProveedoresView.vue') },
      { path: 'tecnicos',     component: () => import('@/views/admin/TecnicosView.vue') },
      { path: 'recordatorios',component: () => import('@/views/admin/RecordatoriosView.vue') },
      { path: 'facturacion',  component: () => import('@/views/admin/FacturacionView.vue') },
      { path: 'usuarios',     component: () => import('@/views/admin/UsuariosView.vue') },
    ]
  },

  // Tecnico layout - su propio espacio de trabajo
  {
    path: '/tecnico',
    component: () => import('@/views/layouts/TecnicoLayout.vue'),
    meta: { requiresAuth: true, roles: ['tecnico'] },
    children: [
      { path: '', component: () => import('@/views/tecnico/DashboardView.vue') },
      { path: 'mis-ordenes',  component: () => import('@/views/tecnico/MisOrdenesView.vue') },
      { path: 'orden/:id',    component: () => import('@/views/tecnico/OrdenDetalleView.vue') },
      { path: 'nueva-orden',  component: () => import('@/views/tecnico/NuevaOrdenView.vue') },
      { path: 'diagnostico',  component: () => import('@/views/tecnico/MisOrdenesView.vue') }, // alias
      { path: 'inventario',   component: () => import('@/views/tecnico/InventarioView.vue') },
      { path: 'clientes',     component: () => import('@/views/tecnico/ClientesView.vue') },
    ]
  },

  // Usuario (cliente) layout
  {
    path: '/mi-taller',
    component: () => import('@/views/layouts/UsuarioLayout.vue'),
    meta: { requiresAuth: true, roles: ['usuario'] },
    children: [
      { path: '', redirect: '/mi-taller/inicio' },
      { path: 'inicio',        component: () => import('@/views/usuario/InicioView.vue') },
      { path: 'mis-autos',     component: () => import('@/views/usuario/MisAutosView.vue') },
      { path: 'mis-ordenes',   component: () => import('@/views/usuario/MisOrdenesView.vue') },
      { path: 'historial',     component: () => import('@/views/usuario/HistorialView.vue') },
      { path: 'cotizacion/:id',component: () => import('@/views/usuario/CotizacionView.vue') },
    ]
  },

  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuth) return '/login'
  if (to.meta.guest && auth.isAuth) {
    if (auth.usuario?.rol === 'usuario') return '/mi-taller'
    if (auth.usuario?.rol === 'tecnico') return '/tecnico'
    return '/dashboard'
  }
  if (to.meta.roles && auth.isAuth && !to.meta.roles.includes(auth.usuario?.rol)) {
    if (auth.usuario?.rol === 'usuario') return '/mi-taller'
    if (auth.usuario?.rol === 'tecnico') return '/tecnico'
    return '/dashboard'
  }
})

export default router
