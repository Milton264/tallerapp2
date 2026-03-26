<<<<<<< HEAD
# AutoTaller Pro v2

Sistema completo de gestión de taller mecánico con 3 roles diferenciados.

## Roles del sistema

| Rol | Acceso | Registro |
|-----|--------|----------|
| **Admin** | Todo el sistema + usuarios + facturación | Código `ADMIN-MASTER-2024` |
| **Técnico** | Órdenes, diagnóstico, inventario, clientes | Código `TALLER-TEC-PRO` |
| **Usuario** | Portal propio — ver sus autos y reparaciones | Sin código |

## Inicio rápido

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Edita .env: pon DB_PASSWORD y un JWT_SECRET
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# http://localhost:5173
```

## Cuentas de prueba (datos precargados)

| Email | Password | Rol |
|-------|----------|-----|
| admin@autotaller.com | admin123 | Admin |
| roberto@autotaller.com | tec123 | Técnico |
| ana@autotaller.com | tec123 | Técnico |
| miguel@autotaller.com | tec123 | Técnico |
| juan@gmail.com | user123 | Usuario |
| maria@gmail.com | user123 | Usuario |

## Datos precargados al iniciar

- 6 usuarios (1 admin, 3 técnicos, 2 usuarios)
- 6 clientes y 7 vehículos
- 4 proveedores
- 15 repuestos en inventario
- 6 órdenes en distintos estados
- Diagnósticos, presupuestos, facturas pagadas
- Historial de estados y recordatorios

## Especialidades de técnicos
Motor y Transmisión, Frenos y Suspensión, Electrónica Automotriz, Aire Acondicionado, Carrocería y Pintura, Escape y Emisiones, Llantas y Alineación, Diagnosis OBD

## Portal de usuario (cliente)
- Inicio con héroe visual y resumen de estado
- Mis Vehículos — fotos reales por tipo
- Mis Órdenes — tracker de progreso en tiempo real
- Historial completo de servicios
- Cotización — aprobar o rechazar presupuestos desde el celular

## Servicios opcionales (de pago)

| Servicio | Uso | Costo |
|----------|-----|-------|
| Stripe | Pagos con tarjeta | 2.9% + $0.30/transacción |
| Twilio | WhatsApp / SMS | ~$0.005/msg |
| Gmail SMTP | Email | Gratuito |
=======
# tallerapp2
>>>>>>> 4c6fb18514c9691b6cedb7a6847279b79e7ac70b
