<template>
  <div class="tec-layout">
    <!-- Sidebar compacta estilo taller -->
    <aside class="tec-sidebar">
      <div class="tec-logo">
        <svg width="26" height="26" viewBox="0 0 40 40" fill="none">
          <rect width="40" height="40" rx="8" fill="#e89820"/>
          <path d="M10 30L20 10L30 30" stroke="#0c0c0e" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M14 23h12" stroke="#0c0c0e" stroke-width="3.2" stroke-linecap="round"/>
        </svg>
        <div class="tec-logo-text">
          <div class="tec-logo-name">AutoTaller</div>
          <div class="tec-logo-rol">Técnico</div>
        </div>
      </div>

      <!-- Avatar y nombre del técnico -->
      <div class="tec-profile">
        <div class="tec-av-big">{{ auth.usuario?.nombre?.charAt(0)?.toUpperCase() }}</div>
        <div class="tec-profile-info">
          <div class="tec-profile-name">{{ auth.usuario?.nombre?.split(' ')[0] }}</div>
          <div class="tec-profile-esp">{{ auth.usuario?.especialidad || 'General' }}</div>
        </div>
        <div class="tec-status-dot"></div>
      </div>

      <!-- Nav -->
      <nav class="tec-nav">
        <RouterLink to="/tecnico" class="tec-nav-item" exact>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
          Mi tablero
        </RouterLink>
        <RouterLink to="/tecnico/mis-ordenes" class="tec-nav-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          Mis órdenes
          <span v-if="conteoActivas > 0" class="tec-badge">{{ conteoActivas }}</span>
        </RouterLink>
        <RouterLink to="/tecnico/diagnostico" class="tec-nav-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/></svg>
          Diagnóstico
        </RouterLink>
        <RouterLink to="/tecnico/inventario" class="tec-nav-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
          Inventario
        </RouterLink>
        <RouterLink to="/tecnico/clientes" class="tec-nav-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          Clientes
        </RouterLink>
      </nav>

      <button class="tec-signout" @click="salir">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        Salir
      </button>
    </aside>

    <!-- Main -->
    <div class="tec-main">
      <header class="tec-topbar">
        <div class="tec-topbar-left">
          <div class="tec-clock">{{ time }}</div>
          <div class="tec-topbar-sep"></div>
          <div class="tec-date">{{ fecha }}</div>
        </div>
        <div class="tec-topbar-right">
          <RouterLink to="/tecnico/nueva-orden" class="btn btn-primary btn-sm">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Nueva orden
          </RouterLink>
        </div>
      </header>

      <main class="tec-content">
        <RouterView v-slot="{ Component }">
          <Transition name="tfade" mode="out-in">
            <component :is="Component" :key="$route.path" />
          </Transition>
        </RouterView>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ordenesAPI } from '@/services/api'

const auth = useAuthStore()
const router = useRouter()
const time = ref('')
const fecha = ref('')
const conteoActivas = ref(0)

function salir() { auth.logout(); router.push('/login') }

let timer
onMounted(async () => {
  const tick = () => {
    const now = new Date()
    time.value = now.toLocaleTimeString('es-SV', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    fecha.value = now.toLocaleDateString('es-SV', { weekday: 'short', day: 'numeric', month: 'short' })
  }
  tick(); timer = setInterval(tick, 1000)
  try {
    const ordenes = await ordenesAPI.listar({ tecnico_id: auth.usuario?.id })
    conteoActivas.value = ordenes.filter(o => !['entregado','cancelado','terminado'].includes(o.estado)).length
  } catch {}
})
onUnmounted(() => clearInterval(timer))
</script>

<style scoped>
.tec-layout { display: flex; min-height: 100vh; background: var(--bg); }

.tec-sidebar {
  width: 200px; flex-shrink: 0;
  background: var(--bg-2);
  border-right: 1px solid var(--border);
  display: flex; flex-direction: column;
  position: fixed; left: 0; top: 0; bottom: 0;
  z-index: 100;
}

.tec-logo {
  display: flex; align-items: center; gap: 9px;
  padding: 14px 14px 12px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}
.tec-logo-name { font-family: var(--fd); font-size: .9rem; font-weight: 900; text-transform: uppercase; letter-spacing: .02em; line-height: 1; }
.tec-logo-rol { font-family: var(--fd); font-size: 8px; font-weight: 700; letter-spacing: .2em; text-transform: uppercase; color: var(--amber); margin-top: 1px; }

.tec-profile {
  display: flex; align-items: center; gap: 9px;
  padding: 14px 12px;
  border-bottom: 1px solid var(--border);
  position: relative;
  flex-shrink: 0;
}
.tec-av-big {
  width: 36px; height: 36px; border-radius: 9px; flex-shrink: 0;
  background: linear-gradient(135deg, var(--amber), #e07830);
  color: #0c0c0e;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--fd); font-size: 16px; font-weight: 900;
}
.tec-profile-name { font-family: var(--fd); font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: .02em; line-height: 1; }
.tec-profile-esp { font-size: 10px; color: var(--text-3); margin-top: 2px; }
.tec-status-dot {
  position: absolute; top: 12px; right: 12px;
  width: 7px; height: 7px; border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 6px var(--green);
}

.tec-nav { flex: 1; padding: 10px 8px; display: flex; flex-direction: column; gap: 2px; overflow-y: auto; }
.tec-nav-item {
  display: flex; align-items: center; gap: 9px;
  padding: 8px 9px; border-radius: 6px;
  color: var(--text-3); font-size: 12px; font-weight: 500;
  transition: all .12s; text-decoration: none;
  position: relative;
}
.tec-nav-item:hover { background: var(--bg-3); color: var(--text-2); }
.tec-nav-item.router-link-active { background: var(--amber-dim); color: var(--amber); border: 1px solid var(--amber-bdr); font-weight: 600; }
.tec-badge {
  margin-left: auto;
  background: var(--red); color: #fff;
  font-family: var(--fd); font-size: 9px; font-weight: 800;
  border-radius: 99px; padding: 1px 5px; min-width: 16px; text-align: center;
}

.tec-signout {
  display: flex; align-items: center; gap: 7px;
  margin: 0 8px 12px;
  padding: 8px 10px; border-radius: 6px;
  background: none; border: 1px solid var(--border-2);
  cursor: pointer; color: var(--text-3);
  font-family: var(--fd); font-size: 11px; font-weight: 700;
  text-transform: uppercase; letter-spacing: .05em;
  transition: all .15s;
}
.tec-signout:hover { color: var(--red); border-color: rgba(224,80,80,.3); background: var(--red-dim); }

.tec-main { flex: 1; margin-left: 200px; min-height: 100vh; display: flex; flex-direction: column; }

.tec-topbar {
  height: var(--hh); background: var(--bg-2);
  border-bottom: 1px solid var(--border);
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 20px; position: sticky; top: 0; z-index: 50; flex-shrink: 0;
}
.tec-topbar-left { display: flex; align-items: center; gap: 12px; }
.tec-clock { font-family: var(--fd); font-size: 14px; font-weight: 700; color: var(--amber); letter-spacing: .08em; }
.tec-topbar-sep { width: 1px; height: 14px; background: var(--border-2); }
.tec-date { font-family: var(--fd); font-size: 11px; font-weight: 600; color: var(--text-3); text-transform: uppercase; letter-spacing: .06em; }
.tec-topbar-right { display: flex; align-items: center; gap: 8px; }

.tec-content { flex: 1; }

.tfade-enter-active, .tfade-leave-active { transition: opacity .15s ease; }
.tfade-enter-from, .tfade-leave-to { opacity: 0; }
</style>
