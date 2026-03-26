<template>
  <div class="portal-root">
    <header class="portal-header">
      <div class="portal-header-inner">
        <div class="portal-logo">
          <svg width="26" height="26" viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="8" fill="#e89820"/>
            <path d="M10 30L20 10L30 30" stroke="#0c0c0e" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M14 23h12" stroke="#0c0c0e" stroke-width="3.2" stroke-linecap="round"/>
          </svg>
          <div><div class="pl-name">AutoTaller Pro</div><div class="pl-sub">Portal del cliente</div></div>
        </div>
        <nav class="portal-nav">
          <RouterLink to="/mi-taller/inicio" class="pnav">Inicio</RouterLink>
          <RouterLink to="/mi-taller/mis-autos" class="pnav">Mis vehículos</RouterLink>
          <RouterLink to="/mi-taller/mis-ordenes" class="pnav">Mis órdenes</RouterLink>
          <RouterLink to="/mi-taller/historial" class="pnav">Historial</RouterLink>
        </nav>
        <div class="portal-right">
          <div class="p-user">
            <div class="p-av">{{ auth.usuario?.nombre?.charAt(0)?.toUpperCase() }}</div>
            <div><div class="p-name">{{ auth.usuario?.nombre?.split(' ')[0] }}</div><div class="p-role">Cliente</div></div>
          </div>
          <button class="p-out" @click="salir">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </button>
        </div>
      </div>
    </header>
    <main class="portal-main">
      <RouterView v-slot="{ Component }">
        <Transition name="pfade" mode="out-in">
          <component :is="Component" :key="$route.path" />
        </Transition>
      </RouterView>
    </main>
    <nav class="portal-mob">
      <RouterLink to="/mi-taller/inicio" class="pmob">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg><span>Inicio</span>
      </RouterLink>
      <RouterLink to="/mi-taller/mis-autos" class="pmob">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v9a2 2 0 0 1-2 2h-2"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg><span>Autos</span>
      </RouterLink>
      <RouterLink to="/mi-taller/mis-ordenes" class="pmob">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg><span>Órdenes</span>
      </RouterLink>
      <RouterLink to="/mi-taller/historial" class="pmob">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><span>Historial</span>
      </RouterLink>
    </nav>
  </div>
</template>
<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
const auth = useAuthStore(), router = useRouter()
function salir() { auth.logout(); router.push('/login') }
</script>
<style scoped>
.portal-root { min-height: 100vh; background: var(--bg); display: flex; flex-direction: column; }
.portal-header { background: var(--bg-2); border-bottom: 1px solid var(--border); position: sticky; top: 0; z-index: 100; }
.portal-header-inner { max-width: 1200px; margin: 0 auto; padding: 0 24px; height: 56px; display: flex; align-items: center; gap: 16px; }
.portal-logo { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.pl-name { font-family: var(--fd); font-weight: 900; font-size: .9rem; text-transform: uppercase; letter-spacing: .02em; line-height: 1; }
.pl-sub { font-family: var(--fd); font-size: 8px; font-weight: 700; letter-spacing: .15em; text-transform: uppercase; color: var(--amber); }
.portal-nav { display: flex; gap: 2px; flex: 1; margin-left: 16px; }
.pnav { font-family: var(--fd); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: var(--text-3); padding: 6px 11px; border-radius: 5px; text-decoration: none; transition: all .12s; }
.pnav:hover { color: var(--text-2); background: var(--bg-3); }
.pnav.router-link-active { color: var(--amber); background: var(--amber-dim); }
.portal-right { display: flex; align-items: center; gap: 10px; margin-left: auto; }
.p-user { display: flex; align-items: center; gap: 8px; }
.p-av { width: 28px; height: 28px; border-radius: 6px; background: var(--amber); color: #0c0c0e; display: flex; align-items: center; justify-content: center; font-family: var(--fd); font-size: 12px; font-weight: 800; }
.p-name { font-family: var(--fd); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; line-height: 1; }
.p-role { font-family: var(--fd); font-size: 8px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--amber); }
.p-out { background: none; border: 1px solid var(--border-2); border-radius: var(--r-sm); padding: 6px; cursor: pointer; color: var(--text-3); display: flex; transition: all .12s; }
.p-out:hover { color: var(--red); border-color: rgba(224,80,80,.3); background: var(--red-dim); }
.portal-main { flex: 1; max-width: 1200px; width: 100%; margin: 0 auto; padding: 24px 24px; }
.portal-mob { display: none; background: var(--bg-2); border-top: 1px solid var(--border); position: fixed; bottom: 0; left: 0; right: 0; z-index: 100; }
.pmob { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 9px 4px 7px; font-family: var(--fd); font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: var(--text-3); text-decoration: none; transition: color .12s; }
.pmob.router-link-active { color: var(--amber); }
@media (max-width: 768px) { .portal-nav { display: none; } .portal-mob { display: flex; } .portal-main { padding: 14px 14px 80px; } }
.pfade-enter-active, .pfade-leave-active { transition: opacity .15s ease; }
.pfade-enter-from, .pfade-leave-to { opacity: 0; }
</style>
