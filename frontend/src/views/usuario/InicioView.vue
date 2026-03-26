<template>
  <div class="u-inicio">
    <!-- Hero con imagen real -->
    <div class="u-hero">
      <div class="u-hero-overlay"></div>
      <img src="https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=1200&q=80&auto=format&fit=crop" class="u-hero-img" alt="Taller" />
      <div class="u-hero-content">
        <div class="u-hero-label">Bienvenido al portal de clientes</div>
        <div class="u-hero-name">{{ auth.usuario?.nombre }}</div>
        <div class="u-hero-sub">Sigue el estado de tus vehículos en tiempo real</div>
      </div>
    </div>

    <!-- Stats -->
    <div class="u-stats" v-if="perfil">
      <div class="u-stat"><div class="u-stat-v">{{ perfil.vehiculos?.length || 0 }}</div><div class="u-stat-l">Vehículos</div></div>
      <div class="u-stat"><div class="u-stat-v">{{ activas }}</div><div class="u-stat-l">En servicio</div></div>
      <div class="u-stat"><div class="u-stat-v">{{ total }}</div><div class="u-stat-l">Total servicios</div></div>
    </div>

    <!-- Órdenes activas -->
    <div v-if="activas > 0" class="u-section">
      <div class="u-section-header">
        <div class="u-section-title">Reparaciones en curso</div>
        <RouterLink to="/mi-taller/mis-ordenes" class="u-section-more">Ver todas</RouterLink>
      </div>
      <div class="u-ordenes-grid">
        <div v-for="o in ordenesActivas" :key="o.id" class="u-orden-card">
          <div class="uoc-header">
            <span class="uoc-num">{{ o.numero_orden }}</span>
            <span :class="['badge', estadoBadge(o.estado)]">{{ estadoLabel(o.estado) }}</span>
          </div>
          <div class="uoc-vehicle">{{ o.marca }} {{ o.modelo }}</div>
          <div class="uoc-placa">{{ o.placa }}</div>
          <!-- Progreso -->
          <div class="uoc-prog">
            <div class="prog-track">
              <div v-for="(s, i) in pasos" :key="s.val" class="prog-step"
                :class="{ done: pasoIdx(o.estado) > i, active: pasoIdx(o.estado) === i }">
                <div class="prog-dot"></div>
                <div class="prog-lbl">{{ s.short }}</div>
              </div>
            </div>
          </div>
          <div class="uoc-footer">
            <div v-if="o.pres_total" class="uoc-price">${{ fmt(o.pres_total) }}</div>
            <RouterLink v-if="o.pres_estado === 'pendiente'" :to="'/mi-taller/cotizacion/' + o.id" class="uoc-cta">
              Aprobar cotización
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
            </RouterLink>
          </div>
        </div>
      </div>
    </div>

    <!-- Mis vehículos -->
    <div v-if="perfil?.vehiculos?.length" class="u-section">
      <div class="u-section-header">
        <div class="u-section-title">Mis vehículos</div>
        <RouterLink to="/mi-taller/mis-autos" class="u-section-more">Ver todos</RouterLink>
      </div>
      <div class="u-veh-row">
        <div v-for="v in perfil.vehiculos.slice(0, 3)" :key="v.id" class="u-veh-card">
          <div class="uvc-img">
            <img :src="carImg(v.tipo)" :alt="v.marca" />
            <div class="uvc-img-overlay">
              <div class="uvc-placa">{{ v.placa }}</div>
            </div>
          </div>
          <div class="uvc-body">
            <div class="uvc-marca">{{ v.marca }}</div>
            <div class="uvc-modelo">{{ v.modelo }} {{ v.anio }}</div>
            <div class="uvc-tipo">{{ v.tipo }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Info del taller -->
    <div class="u-taller">
      <div class="u-taller-img-wrap">
        <img src="https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=600&q=80&auto=format&fit=crop" alt="Taller" />
      </div>
      <div class="u-taller-info">
        <div class="uti-label">Tu taller de confianza</div>
        <div class="uti-name">AutoTaller Pro</div>
        <div class="uti-details">
          <div class="uti-row">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="10" r="3"/><path d="M12 21.7C17.3 17 20 13 20 10a8 8 0 1 0-16 0c0 3 2.7 6.9 8 11.7z"/></svg>
            Col. Escalón, San Salvador
          </div>
          <div class="uti-row">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.71 3.38 2 2 0 0 1 3.68 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.9a16 16 0 0 0 6.06 6.06l1.07-1.07a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            7890-1234
          </div>
          <div class="uti-row">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            Lun – Sáb, 7:00 AM – 6:00 PM
          </div>
        </div>
        <div class="uti-services">
          <span v-for="s in ['Mantenimiento','Motor','Frenos','Suspensión','Electrónica','A/C','Transmisión','Llantas']" :key="s" class="uti-chip">{{ s }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { ordenesAPI } from '@/services/api'

const auth = useAuthStore()
const perfil = ref(null), ordenes = ref([])

const pasos = [
  { val:'recibido', short:'Recibido' }, { val:'diagnostico', short:'Diagnóst.' },
  { val:'en_reparacion', short:'Reparación' }, { val:'terminado', short:'Listo' }, { val:'entregado', short:'Entregado' }
]

const ordenesActivas = computed(() => ordenes.value.filter(o => !['entregado','cancelado'].includes(o.estado)))
const activas = computed(() => ordenesActivas.value.length)
const total = computed(() => ordenes.value.length)

const estadoBadge = e => ({ recibido:'badge-blue', diagnostico:'badge-amber', esperando_repuestos:'badge-orange', en_reparacion:'badge-orange', terminado:'badge-green', listo_recoger:'badge-green', entregado:'badge-gray' })[e] || 'badge-gray'
const estadoLabel = e => ({ recibido:'Recibido', diagnostico:'En diagnóstico', esperando_repuestos:'Esp. repuestos', en_reparacion:'En reparación', terminado:'Terminado', listo_recoger:'Listo para recoger', entregado:'Entregado' })[e] || e
const pasoIdx = e => pasos.findIndex(p => p.val === e)
const fmt = v => Number(v||0).toLocaleString('es-SV', { minimumFractionDigits: 2 })
const carImg = t => ({ sedan:'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&q=70&auto=format&fit=crop', suv:'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&q=70&auto=format&fit=crop', pickup:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=70&auto=format&fit=crop', moto:'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=400&q=70&auto=format&fit=crop' })[t] || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=400&q=70&auto=format&fit=crop'

onMounted(async () => {
  try { [perfil.value, ordenes.value] = await Promise.all([ordenesAPI.miPerfil(), ordenesAPI.misOrdenes()]) } catch {}
})
</script>

<style scoped>
.u-inicio { display: flex; flex-direction: column; gap: 26px; }

/* Hero */
.u-hero { position: relative; border-radius: var(--r-lg); overflow: hidden; height: 220px; }
.u-hero-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.u-hero-overlay { position: absolute; inset: 0; background: linear-gradient(135deg, rgba(12,12,14,.85) 40%, rgba(12,12,14,.3)); z-index: 1; }
.u-hero-content { position: absolute; inset: 0; z-index: 2; padding: 28px 32px; display: flex; flex-direction: column; justify-content: flex-end; }
.u-hero-label { font-family: var(--fd); font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .15em; color: var(--amber); margin-bottom: 6px; }
.u-hero-name { font-family: var(--fd); font-size: 2rem; font-weight: 900; text-transform: uppercase; letter-spacing: .01em; color: #fff; line-height: 1; margin-bottom: 4px; }
.u-hero-sub { font-size: 13px; color: rgba(255,255,255,.5); }

/* Stats */
.u-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.u-stat { background: var(--bg-2); border: 1px solid var(--border); border-radius: var(--r); padding: 16px 20px; }
.u-stat-v { font-family: var(--fd); font-size: 2.2rem; font-weight: 900; line-height: 1; }
.u-stat-l { font-family: var(--fd); font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; color: var(--text-3); margin-top: 4px; }

/* Section */
.u-section { display: flex; flex-direction: column; gap: 12px; }
.u-section-header { display: flex; align-items: center; justify-content: space-between; }
.u-section-title { font-family: var(--fd); font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: .08em; color: var(--text-2); }
.u-section-more { font-family: var(--fd); font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: var(--amber); text-decoration: none; }

/* Orden cards */
.u-ordenes-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; }
.u-orden-card { background: var(--bg-2); border: 1px solid var(--border); border-radius: var(--r); padding: 16px; display: flex; flex-direction: column; gap: 10px; }
.uoc-header { display: flex; align-items: center; justify-content: space-between; }
.uoc-num { font-family: var(--fd); font-size: 11px; font-weight: 800; color: var(--amber); letter-spacing: .06em; }
.uoc-vehicle { font-weight: 700; font-size: 15px; color: var(--text); }
.uoc-placa { font-family: var(--fd); font-size: 12px; font-weight: 700; color: var(--text-3); letter-spacing: .06em; }

/* Progress tracker */
.prog-track { display: flex; justify-content: space-between; position: relative; }
.prog-track::before { content: ''; position: absolute; top: 5px; left: 0; right: 0; height: 2px; background: var(--bg-4); z-index: 0; }
.prog-step { display: flex; flex-direction: column; align-items: center; gap: 4px; z-index: 1; flex: 1; }
.prog-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--bg-4); border: 2px solid var(--bg-2); transition: background .2s; }
.prog-step.done .prog-dot { background: var(--green); }
.prog-step.active .prog-dot { background: var(--amber); box-shadow: 0 0 0 3px var(--amber-glow); }
.prog-lbl { font-family: var(--fd); font-size: 7px; font-weight: 700; text-transform: uppercase; color: var(--text-3); text-align: center; }
.prog-step.active .prog-lbl { color: var(--amber); }
.prog-step.done .prog-lbl { color: var(--green); }

.uoc-footer { display: flex; align-items: center; justify-content: space-between; padding-top: 8px; border-top: 1px solid var(--border); }
.uoc-price { font-family: var(--fd); font-size: 15px; font-weight: 800; color: var(--text); }
.uoc-cta { display: flex; align-items: center; gap: 4px; font-family: var(--fd); font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; background: var(--amber); color: #0c0c0e; padding: 5px 10px; border-radius: 4px; text-decoration: none; transition: all .15s; }
.uoc-cta:hover { background: var(--amber-2); }

/* Vehículos */
.u-veh-row { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
.u-veh-card { background: var(--bg-2); border: 1px solid var(--border); border-radius: var(--r); overflow: hidden; transition: border-color .15s; }
.u-veh-card:hover { border-color: var(--border-2); }
.uvc-img { position: relative; height: 140px; overflow: hidden; }
.uvc-img img { width: 100%; height: 100%; object-fit: cover; }
.uvc-img-overlay { position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(to top, rgba(12,12,14,.8), transparent); padding: 10px 12px; }
.uvc-placa { font-family: var(--fd); font-size: 12px; font-weight: 800; color: var(--amber); letter-spacing: .08em; }
.uvc-body { padding: 12px 14px; }
.uvc-marca { font-family: var(--fd); font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; color: var(--text-3); }
.uvc-modelo { font-family: var(--fd); font-size: 1rem; font-weight: 800; text-transform: uppercase; letter-spacing: .01em; }
.uvc-tipo { font-size: 11px; color: var(--text-3); margin-top: 1px; text-transform: capitalize; }

/* Taller info */
.u-taller { display: grid; grid-template-columns: 240px 1fr; background: var(--bg-2); border: 1px solid var(--border); border-radius: var(--r-lg); overflow: hidden; }
.u-taller-img-wrap { height: 100%; min-height: 200px; overflow: hidden; }
.u-taller-img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
.u-taller-info { padding: 24px; display: flex; flex-direction: column; gap: 16px; }
.uti-label { font-family: var(--fd); font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .12em; color: var(--amber); }
.uti-name { font-family: var(--fd); font-size: 1.5rem; font-weight: 900; text-transform: uppercase; line-height: 1; }
.uti-details { display: flex; flex-direction: column; gap: 7px; }
.uti-row { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-2); }
.uti-services { display: flex; flex-wrap: wrap; gap: 5px; }
.uti-chip { font-family: var(--fd); font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; background: var(--bg-3); border: 1px solid var(--border-2); color: var(--text-3); padding: 3px 8px; border-radius: 3px; }

@media (max-width: 768px) {
  .u-stats { grid-template-columns: 1fr 1fr; }
  .u-taller { grid-template-columns: 1fr; }
  .u-taller-img-wrap { min-height: 150px; }
}
</style>
