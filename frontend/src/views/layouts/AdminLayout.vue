<template>
  <div class="layout">
    <aside class="sidebar" :class="{ collapsed }">
      <div class="sidebar-logo">
        <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
          <rect width="40" height="40" rx="8" fill="#e89820"/>
          <path d="M10 30L20 10L30 30" stroke="#0c0c0e" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M14 23h12" stroke="#0c0c0e" stroke-width="3.2" stroke-linecap="round"/>
        </svg>
        <div class="sb-brand">
          <div class="sb-name">AutoTaller</div>
          <div class="sb-tag">PRO</div>
        </div>
      </div>

      <nav class="sb-nav">
        <div v-for="sec in sections" :key="sec.label" class="sb-section">
          <div class="sb-sec-label">{{ sec.label }}</div>
          <RouterLink v-for="item in sec.items" :key="item.to" :to="item.to" class="sb-item" :title="collapsed ? item.label : ''">
            <span class="sb-item-icon" v-html="item.svg"></span>
            <span class="sb-item-label">{{ item.label }}</span>
          </RouterLink>
        </div>
      </nav>

      <div class="sb-footer">
        <div class="sb-user">
          <div class="sb-avatar">{{ auth.usuario?.nombre?.charAt(0)?.toUpperCase() }}</div>
          <div class="sb-user-info">
            <div class="sb-user-name">{{ auth.usuario?.nombre }}</div>
            <div class="sb-user-rol">{{ rolLabel[auth.usuario?.rol] }}</div>
          </div>
        </div>
        <button class="signout" @click="salir" title="Salir">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        </button>
      </div>
    </aside>

    <div class="main" :class="{ expanded: collapsed }">
      <header class="topbar">
        <button class="tb-toggle" @click="collapsed = !collapsed">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
        <div class="tb-right">
          <span class="tb-dot"></span>
          <span class="tb-time">{{ time }}</span>
          <div class="tb-div"></div>
          <span :class="['badge', rolBadge[auth.usuario?.rol]]">{{ rolLabel[auth.usuario?.rol] }}</span>
        </div>
      </header>
      <main class="content">
        <RouterView v-slot="{ Component }">
          <Transition name="fade" mode="out-in">
            <component :is="Component" :key="$route.path" />
          </Transition>
        </RouterView>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const collapsed = ref(false)
const time = ref('')

const rolLabel = { admin: 'Administrador', tecnico: 'Técnico', usuario: 'Cliente' }
const rolBadge = { admin: 'badge-amber', tecnico: 'badge-blue', usuario: 'badge-gray' }

const svg = {
  grid: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
  plus: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>',
  clip: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
  users: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  car: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v9a2 2 0 0 1-2 2h-2"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
  box: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>',
  truck: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
  wrench: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  bell: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  dollar: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
  shield: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
}

const sections = computed(() => {
  const base = [
    { label: 'Principal', items: [
      { to: '/dashboard',   label: 'Dashboard',   svg: svg.grid },
      { to: '/recepcion',   label: 'Nueva Orden',  svg: svg.plus },
      { to: '/ordenes',     label: 'Órdenes',      svg: svg.clip },
    ]},
    { label: 'Gestión', items: [
      { to: '/clientes',    label: 'Clientes',     svg: svg.users },
      { to: '/vehiculos',   label: 'Vehículos',    svg: svg.car },
      { to: '/inventario',  label: 'Inventario',   svg: svg.box },
      { to: '/tecnicos',    label: 'Técnicos',     svg: svg.wrench },
      { to: '/recordatorios',label:'Recordatorios',svg: svg.bell },
    ]},
  ]
  if (auth.isAdmin) {
    base.push({ label: 'Admin', items: [
      { to: '/proveedores', label: 'Proveedores',  svg: svg.truck },
      { to: '/facturacion', label: 'Facturación',  svg: svg.dollar },
      { to: '/usuarios',    label: 'Usuarios',     svg: svg.shield },
    ]})
  }
  return base
})

function salir() { auth.logout(); router.push('/login') }

let timer
onMounted(() => {
  const tick = () => { time.value = new Date().toLocaleTimeString('es-SV', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }
  tick(); timer = setInterval(tick, 1000)
})
onUnmounted(() => clearInterval(timer))
</script>

<style scoped>
.layout { display: flex; min-height: 100vh; }
.sidebar { width: var(--sw); min-height: 100vh; background: var(--bg-2); border-right: 1px solid var(--border); display: flex; flex-direction: column; position: fixed; left: 0; top: 0; bottom: 0; z-index: 100; transition: width .22s ease; overflow: hidden; }
.sidebar.collapsed { width: 52px; }
.sidebar-logo { display: flex; align-items: center; gap: 10px; padding: 14px 12px 12px; border-bottom: 1px solid var(--border); white-space: nowrap; overflow: hidden; flex-shrink: 0; }
.sb-brand { display: flex; flex-direction: column; }
.sb-name { font-family: var(--fd); font-size: .95rem; font-weight: 900; text-transform: uppercase; letter-spacing: .02em; line-height: 1; }
.sb-tag { font-family: var(--fd); font-size: 8px; font-weight: 900; letter-spacing: .3em; color: var(--amber); line-height: 1; margin-top: 1px; }
.sidebar.collapsed .sb-brand,.sidebar.collapsed .sb-item-label,.sidebar.collapsed .sb-sec-label,.sidebar.collapsed .sb-user-info { display: none; }
.sb-nav { flex: 1; overflow-y: auto; padding: 10px 7px; display: flex; flex-direction: column; gap: 14px; }
.sb-section { display: flex; flex-direction: column; gap: 1px; }
.sb-sec-label { font-family: var(--fd); font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .12em; color: var(--text-3); padding: 4px 9px 5px; white-space: nowrap; overflow: hidden; }
.sb-item { display: flex; align-items: center; gap: 9px; padding: 7px 9px; border-radius: 5px; color: var(--text-3); transition: all .12s; white-space: nowrap; overflow: hidden; text-decoration: none; }
.sb-item:hover { background: var(--bg-3); color: var(--text-2); }
.sb-item.router-link-active { background: var(--amber-dim); color: var(--amber); border: 1px solid var(--amber-bdr); }
.sb-item-icon { flex-shrink: 0; width: 16px; display: flex; align-items: center; justify-content: center; }
.sb-item-label { font-family: var(--fd); font-size: 11px; font-weight: 600; letter-spacing: .03em; text-transform: uppercase; }
.sb-footer { border-top: 1px solid var(--border); padding: 10px 9px; display: flex; align-items: center; gap: 8px; overflow: hidden; flex-shrink: 0; }
.sb-avatar { width: 28px; height: 28px; border-radius: 5px; background: var(--amber); color: #0c0c0e; display: flex; align-items: center; justify-content: center; font-family: var(--fd); font-size: 12px; font-weight: 800; flex-shrink: 0; }
.sb-user-name { font-size: 11px; font-weight: 600; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sb-user-rol { font-family: var(--fd); font-size: 8px; font-weight: 700; color: var(--text-3); text-transform: uppercase; letter-spacing: .08em; }
.sb-user { display: flex; align-items: center; gap: 8px; flex: 1; overflow: hidden; }
.signout { flex-shrink: 0; background: none; border: none; cursor: pointer; color: var(--text-3); padding: 5px; border-radius: 4px; transition: all .15s; display: flex; }
.signout:hover { color: var(--red); background: var(--red-dim); }
.sidebar.collapsed .signout { display: none; }
.main { flex: 1; margin-left: var(--sw); min-height: 100vh; display: flex; flex-direction: column; transition: margin-left .22s ease; }
.main.expanded { margin-left: 52px; }
.topbar { height: var(--hh); background: var(--bg-2); border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; padding: 0 18px; position: sticky; top: 0; z-index: 50; flex-shrink: 0; }
.tb-toggle { background: none; border: none; cursor: pointer; color: var(--text-3); padding: 5px; border-radius: 4px; transition: all .15s; display: flex; }
.tb-toggle:hover { color: var(--text); background: var(--bg-3); }
.tb-right { display: flex; align-items: center; gap: 10px; }
.tb-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--green); box-shadow: 0 0 5px var(--green); }
.tb-time { font-family: var(--fd); font-size: 12px; font-weight: 600; color: var(--text-3); letter-spacing: .04em; }
.tb-div { width: 1px; height: 14px; background: var(--border-2); }
.content { flex: 1; }
.fade-enter-active,.fade-leave-active { transition: opacity .16s ease; }
.fade-enter-from,.fade-leave-to { opacity: 0; }
</style>
