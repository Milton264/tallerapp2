<template>
  <div class="auth-root">
    <div class="auth-left">
      <div class="auth-left-inner">
        <div class="brand">
          <div class="brand-icon">
            <svg width="36" height="36" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="8" fill="#e89820"/>
              <path d="M10 30L20 10L30 30" stroke="#0c0c0e" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M14 23h12" stroke="#0c0c0e" stroke-width="3.2" stroke-linecap="round"/>
            </svg>
          </div>
          <div>
            <div class="brand-name">AutoTaller Pro</div>
            <div class="brand-ver">Sistema de gestión v2</div>
          </div>
        </div>

        <div class="auth-hero">
          <img src="https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600&q=80&auto=format&fit=crop" alt="Taller mecánico" class="hero-img" />
          <div class="hero-overlay">
            <div class="hero-stats">
              <div class="hstat"><div class="hstat-v">15+</div><div class="hstat-l">Módulos</div></div>
              <div class="hstat-sep"></div>
              <div class="hstat"><div class="hstat-v">3</div><div class="hstat-l">Roles</div></div>
              <div class="hstat-sep"></div>
              <div class="hstat"><div class="hstat-v">100%</div><div class="hstat-l">Control</div></div>
            </div>
          </div>
        </div>

        <div class="auth-tagline">
          Gestión profesional<br/>para talleres modernos
        </div>
        <div class="auth-features">
          <div class="af" v-for="f in features" :key="f"><span class="af-dot"></span>{{ f }}</div>
        </div>
      </div>
    </div>

    <div class="auth-right">
      <div class="auth-card">
        <div class="auth-tabs">
          <button class="auth-tab" :class="{ active: mode === 'login' }" @click="mode = 'login'">Ingresar</button>
          <button class="auth-tab" :class="{ active: mode === 'register' }" @click="mode = 'register'">Crear cuenta</button>
        </div>

        <!-- LOGIN -->
        <form v-if="mode === 'login'" @submit.prevent="doLogin" class="auth-form">
          <div class="form-group">
            <label>Correo electrónico</label>
            <input v-model="lf.email" type="email" placeholder="correo@taller.com" required autofocus />
          </div>
          <div class="form-group">
            <label>Contraseña</label>
            <div class="pass-wrap">
              <input v-model="lf.password" :type="showPass ? 'text' : 'password'" placeholder="••••••••" required />
              <button type="button" class="pass-eye" @click="showPass = !showPass">
                <svg v-if="!showPass" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
              </button>
            </div>
          </div>
          <div v-if="err" class="auth-err">{{ err }}</div>
          <button type="submit" class="btn btn-primary btn-lg" style="width:100%;justify-content:center" :disabled="loading">
            <span v-if="loading" class="spinner"></span>
            {{ loading ? 'Verificando...' : 'Ingresar al sistema' }}
          </button>
          <div class="demo-hint">
            <div class="demo-title">Cuentas de prueba incluidas:</div>
            <div class="demo-row" @click="lf.email='admin@autotaller.com';lf.password='admin123'"><span class="badge badge-amber">Admin</span> admin@autotaller.com / admin123</div>
            <div class="demo-row" @click="lf.email='roberto@autotaller.com';lf.password='tec123'"><span class="badge badge-blue">Técnico</span> roberto@autotaller.com / tec123</div>
            <div class="demo-row" @click="lf.email='juan@gmail.com';lf.password='user123'"><span class="badge badge-gray">Usuario</span> juan@gmail.com / user123</div>
          </div>
        </form>

        <!-- REGISTER -->
        <form v-else @submit.prevent="doRegister" class="auth-form">
          <div class="form-group">
            <label>Nombre completo *</label>
            <input v-model="rf.nombre" placeholder="Juan García" required />
          </div>
          <div class="form-grid form-grid-2">
            <div class="form-group">
              <label>Email *</label>
              <input v-model="rf.email" type="email" placeholder="juan@email.com" required />
            </div>
            <div class="form-group">
              <label>Teléfono</label>
              <input v-model="rf.telefono" placeholder="7777-0000" />
            </div>
          </div>
          <div class="form-group">
            <label>Contraseña *</label>
            <div class="pass-wrap">
              <input v-model="rf.password" :type="showPass ? 'text' : 'password'" placeholder="Mínimo 6 caracteres" required minlength="6" />
              <button type="button" class="pass-eye" @click="showPass = !showPass">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
            </div>
          </div>
          <div class="form-group">
            <label>Tipo de cuenta</label>
            <div class="rol-grid">
              <div v-for="r in roles" :key="r.val" class="rol-card" :class="{ active: rf.rol === r.val }" @click="rf.rol = r.val">
                <div class="rol-card-icon">
                  <svg :viewBox="r.icon.vb" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5"><path :d="r.icon.d"/></svg>
                </div>
                <div class="rol-card-name">{{ r.label }}</div>
                <div class="rol-card-desc">{{ r.desc }}</div>
                <div v-if="r.locked" class="rol-lock">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  Requiere código
                </div>
              </div>
            </div>
          </div>
          <div v-if="rf.rol === 'admin' || rf.rol === 'tecnico'" class="code-field">
            <label>Código de invitación *</label>
            <input v-model="rf.codigo_invitacion" placeholder="INV-TECNICO-XXXX o código del administrador" />
            <div class="code-note">Este rol requiere un código proporcionado por el administrador del taller</div>
          </div>
          <div v-if="rf.rol === 'tecnico'" class="form-group">
            <label>Especialidad</label>
            <select v-model="rf.especialidad">
              <option value="">General</option>
              <option v-for="e in especialidades" :key="e" :value="e">{{ e }}</option>
            </select>
          </div>
          <div v-if="err" class="auth-err">{{ err }}</div>
          <div v-if="ok" class="auth-ok">{{ ok }}</div>
          <button type="submit" class="btn btn-primary btn-lg" style="width:100%;justify-content:center" :disabled="loading">
            <span v-if="loading" class="spinner"></span>
            {{ loading ? 'Registrando...' : 'Crear cuenta' }}
          </button>
          <div class="first-note">Si eres el primer usuario del sistema, serás registrado automáticamente como Administrador.</div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

const router = useRouter()
const auth = useAuthStore()
const mode = ref('login')
const loading = ref(false)
const err = ref('')
const ok = ref('')
const showPass = ref(false)

const lf = ref({ email: '', password: '' })
const rf = ref({ nombre: '', email: '', password: '', telefono: '', rol: 'usuario', especialidad: '', codigo_invitacion: '' })

const features = ['Recepción y órdenes de trabajo', 'Diagnóstico por sistema', 'Presupuestos automáticos', 'Control de inventario y repuestos', 'Portal exclusivo para clientes']

const especialidades = ['Motor y Transmisión', 'Frenos y Suspensión', 'Electrónica Automotriz', 'Aire Acondicionado', 'Carrocería y Pintura', 'Escape y Emisiones', 'Llantas y Alineación', 'Diagnosis OBD']

const roles = [
  { val: 'usuario', label: 'Cliente', desc: 'Ver mis vehículos y reparaciones', locked: false,
    icon: { vb: '0 0 24 24', d: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z' }},
  { val: 'tecnico', label: 'Técnico', desc: 'Diagnóstico y reparaciones', locked: true,
    icon: { vb: '0 0 24 24', d: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z' }},
  { val: 'admin', label: 'Administrador', desc: 'Acceso total al sistema', locked: true,
    icon: { vb: '0 0 24 24', d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' }},
]

async function doLogin() {
  loading.value = true; err.value = ''
  try {
    await auth.login(lf.value.email, lf.value.password)
    if (auth.isUsuario) router.push('/mi-taller')
    else router.push('/dashboard')
  } catch (e) { err.value = e?.error || 'Credenciales incorrectas' }
  finally { loading.value = false }
}

async function doRegister() {
  loading.value = true; err.value = ''; ok.value = ''
  try {
    const data = await api.post('/auth/register', rf.value)
    ok.value = data.mensaje + ' — Ahora puedes ingresar'
    setTimeout(() => { mode.value = 'login'; lf.value.email = rf.value.email; ok.value = '' }, 2000)
  } catch (e) { err.value = e?.error || 'Error al registrar' }
  finally { loading.value = false }
}
</script>

<style scoped>
.auth-root { display: flex; min-height: 100vh; background: var(--bg); }

.auth-left {
  width: 420px; flex-shrink: 0;
  background: var(--bg-2);
  border-right: 1px solid var(--border);
  display: flex; flex-direction: column;
  position: relative; overflow: hidden;
}
.auth-left-inner { padding: 32px; display: flex; flex-direction: column; gap: 24px; height: 100%; }
.brand { display: flex; align-items: center; gap: 12px; }
.brand-icon { flex-shrink: 0; }
.brand-name { font-family: var(--fd); font-size: 1.1rem; font-weight: 900; text-transform: uppercase; letter-spacing: .02em; }
.brand-ver { font-family: var(--fd); font-size: 9px; font-weight: 700; color: var(--amber); letter-spacing: .12em; text-transform: uppercase; margin-top: 1px; }

.hero-img { width: 100%; height: 220px; object-fit: cover; border-radius: var(--r); display: block; }
.auth-hero { position: relative; border-radius: var(--r); overflow: hidden; }
.hero-overlay { position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(to top, rgba(0,0,0,.85), transparent); padding: 16px; border-radius: 0 0 var(--r) var(--r); }
.hero-stats { display: flex; align-items: center; gap: 16px; }
.hstat { text-align: center; }
.hstat-v { font-family: var(--fd); font-size: 1.5rem; font-weight: 800; color: var(--amber); line-height: 1; }
.hstat-l { font-family: var(--fd); font-size: 9px; font-weight: 700; color: rgba(255,255,255,.5); text-transform: uppercase; letter-spacing: .08em; }
.hstat-sep { width: 1px; height: 28px; background: rgba(255,255,255,.15); }

.auth-tagline { font-family: var(--fd); font-size: 1.2rem; font-weight: 700; text-transform: uppercase; letter-spacing: .02em; color: var(--text); line-height: 1.3; }
.auth-features { display: flex; flex-direction: column; gap: 8px; margin-top: auto; }
.af { display: flex; align-items: center; gap: 9px; font-size: 12px; color: var(--text-3); }
.af-dot { width: 4px; height: 4px; border-radius: 50%; background: var(--amber); flex-shrink: 0; }

.auth-right { flex: 1; display: flex; align-items: center; justify-content: center; padding: 32px; }
.auth-card { width: 100%; max-width: 420px; }

.auth-tabs { display: flex; border-bottom: 1px solid var(--border); margin-bottom: 26px; }
.auth-tab { flex: 1; padding: 11px; text-align: center; font-family: var(--fd); font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--text-3); cursor: pointer; border: none; background: transparent; border-bottom: 2px solid transparent; margin-bottom: -1px; transition: all .15s; }
.auth-tab.active { color: var(--amber); border-bottom-color: var(--amber); }

.auth-form { display: flex; flex-direction: column; gap: 14px; }
.auth-err { background: var(--red-dim); border: 1px solid rgba(224,80,80,.25); border-radius: var(--r-sm); padding: 8px 12px; font-size: 13px; color: var(--red); }
.auth-ok  { background: var(--green-dim); border: 1px solid rgba(77,184,114,.25); border-radius: var(--r-sm); padding: 8px 12px; font-size: 13px; color: var(--green); }

.rol-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 7px; }
.rol-card { background: var(--bg-3); border: 1px solid var(--border-2); border-radius: var(--r-sm); padding: 12px 10px; cursor: pointer; transition: all .15s; text-align: center; }
.rol-card:hover { border-color: var(--border-3); }
.rol-card.active { border-color: var(--amber); background: var(--amber-dim); }
.rol-card-icon { display: flex; justify-content: center; margin-bottom: 7px; color: var(--text-2); }
.rol-card.active .rol-card-icon { color: var(--amber); }
.rol-card-name { font-family: var(--fd); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; margin-bottom: 3px; }
.rol-card-desc { font-size: 10px; color: var(--text-3); line-height: 1.4; }
.rol-lock { display: flex; align-items: center; justify-content: center; gap: 3px; font-size: 9px; color: var(--text-3); margin-top: 5px; font-family: var(--fd); text-transform: uppercase; letter-spacing: .04em; }

.code-field { display: flex; flex-direction: column; gap: 5px; }
.code-note { font-size: 11px; color: var(--text-3); background: var(--bg-3); border: 1px solid var(--border); border-radius: var(--r-sm); padding: 7px 10px; }

.demo-hint { background: var(--bg-3); border: 1px solid var(--border); border-radius: var(--r-sm); padding: 12px; display: flex; flex-direction: column; gap: 6px; }
.demo-title { font-family: var(--fd); font-size: 9px; font-weight: 700; color: var(--text-3); text-transform: uppercase; letter-spacing: .08em; margin-bottom: 2px; }
.demo-row { display: flex; align-items: center; gap: 8px; font-size: 11px; color: var(--text-3); cursor: pointer; padding: 4px 6px; border-radius: 4px; transition: background .1s; }
.demo-row:hover { background: var(--bg-4); color: var(--text-2); }

.first-note { font-size: 11px; color: var(--text-3); background: var(--bg-3); border: 1px solid var(--border); border-radius: var(--r-sm); padding: 8px 10px; }

@media (max-width: 860px) { .auth-left { display: none; } }
</style>
