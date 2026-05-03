# Reporte Técnico — Frave Food Delivery App

## 1. Información General del Proyecto

**Nombre:** Frave Food — Delivery App  
**Tecnologías:** Flutter (Dart) + Node.js (Express) + MySQL  
**Arquitectura frontend:** BLoC (Business Logic Component)  
**Versión de Dart SDK:** >=2.19.4 <3.3.0

La aplicación es un sistema de delivery de comida que maneja tres roles de usuario: Cliente, Repartidor (Delivery) y Administrador. El frontend está construido en Flutter utilizando el patrón BLoC para la gestión de estado, y se comunica con un backend REST API desarrollado en Node.js con Express y base de datos MySQL.

---

## 2. Arquitectura del Sistema

### 2.1 Estructura del Frontend (Flutter)

```
lib/
├── main.dart                          # Punto de entrada, inicialización Firebase y BLoCs
├── data/
│   ├── env/environment.dart           # URL base del API
│   └── local_secure/secure_storage.dart  # Almacenamiento seguro (tokens)
├── domain/
│   ├── bloc/                          # Gestión de estado (BLoC pattern)
│   │   ├── auth/                      # Autenticación (login, logout, check session)
│   │   ├── cart/                      # Carrito de compras
│   │   ├── delivery/                  # Operaciones del repartidor
│   │   ├── general/                   # Estado general de la UI
│   │   ├── map_client/                # Mapa del cliente (seguimiento)
│   │   ├── map_delivery/              # Mapa del repartidor (navegación)
│   │   ├── my_location/               # Ubicación actual del usuario
│   │   ├── orders/                    # Gestión de pedidos
│   │   ├── payments/                  # Procesamiento de pagos
│   │   ├── products/                  # Catálogo de productos
│   │   └── user/                      # Perfil y datos del usuario
│   ├── models/                        # Modelos de datos y respuestas del API
│   └── services/                      # Servicios HTTP (comunicación con backend)
│       ├── auth_Services.dart         # Login y renovación de token
│       ├── category_services.dart     # CRUD de categorías
│       ├── delivery_services.dart     # Consulta de repartidores y órdenes
│       ├── google_services.dart       # API key de Google Maps
│       ├── map_box_services.dart      # Rutas con MapBox Directions API
│       ├── orders_services.dart       # CRUD de órdenes
│       ├── products_services.dart     # CRUD de productos
│       ├── push_notification.dart     # Firebase Cloud Messaging
│       └── user_services.dart         # Perfil, direcciones, registro
└── presentation/
    ├── animations/                    # Animaciones personalizadas
    ├── components/                    # Widgets reutilizables
    ├── helpers/                       # Utilidades (modales, validaciones, navegación)
    ├── screens/
    │   ├── admin/                     # Pantallas del administrador
    │   ├── client/                    # Pantallas del cliente
    │   ├── delivery/                  # Pantallas del repartidor
    │   ├── home/                      # Selección de rol
    │   ├── intro/                     # Splash y verificación de sesión
    │   ├── login/                     # Login, registro, recuperación
    │   └── profile/                   # Edición de perfil y direcciones
    └── themes/                        # Colores y estilos del mapa
```

### 2.2 Estructura del Backend (Node.js)

```
src/
├── Index.js                 # Arranque del servidor (escucha en puerto .env)
├── app.js                   # Configuración de Express, rutas y archivos estáticos
├── Controller/
│   ├── LoginController.js   # Login y renovación de JWT
│   ├── ProductController.js # Productos, categorías, favoritos, órdenes de compra
│   ├── UserController.js    # Registro, perfil, foto, dirección
│   └── category_controller.js  # Consulta de categorías
├── DataBase/
│   └── DataBase.js          # Pool de conexiones MySQL (mysql2/promise)
├── Helpers/
│   ├── JWToken.js           # Generación de JWT (24h de expiración)
│   └── Multer.js            # Configuración de uploads (perfil y productos)
├── Middlewares/
│   ├── ValidateToken.js     # Verificación de JWT en cada request
│   └── ValidatedAuth.js     # Validación de campos con express-validator
├── Routes/
│   ├── auth.routes.js       # POST /api/auth/login, GET /api/auth/renew-login
│   ├── category.routes.js   # GET /api/category/get-all-categories
│   ├── product.routes.js    # CRUD productos, favoritos, órdenes
│   └── user.routes.js       # Registro, perfil, foto, dirección
└── Uploads/                 # Carpetas de archivos estáticos
    ├── Profile/
    ├── Products/
    ├── Home/
    └── Categories/
```

### 2.3 Dependencias Principales

**Flutter (pubspec.yaml):**
- `flutter_bloc` — gestión de estado
- `http` — peticiones HTTP al backend
- `flutter_secure_storage` — almacenamiento seguro del token JWT
- `google_maps_flutter` — mapas integrados
- `geolocator` / `geocoding` — geolocalización
- `polyline_do` — trazado de rutas en mapa
- `socket_io_client` — comunicación en tiempo real
- `firebase_messaging` / `firebase_core` — notificaciones push
- `flutter_local_notifications` — notificaciones locales
- `image_picker` — selección de imágenes
- `carousel_slider` — carrusel de productos
- `shimmer` — efecto de carga
- `google_fonts` — tipografía
- `url_launcher` — apertura de enlaces externos
- `intl` — formato de fechas

**Node.js (package.json):**
- `express` — servidor HTTP
- `mysql2` — conexión a MySQL con promesas
- `jsonwebtoken` — autenticación JWT
- `bcrypt` — hash de contraseñas
- `multer` — manejo de archivos (imágenes)
- `express-validator` — validación de datos
- `dotenv` — variables de entorno
- `fs-extra` — operaciones de archivos

### 2.4 Comunicación Frontend ↔ Backend

La comunicación se realiza mediante peticiones HTTP REST. El frontend almacena el token JWT en `FlutterSecureStorage` y lo envía en el header `xx-token` de cada petición autenticada. El backend valida el token con el middleware `ValidateToken` y extrae el `uidPerson` del payload para identificar al usuario.

Adicionalmente se utiliza Socket.IO para funcionalidades en tiempo real (seguimiento de pedidos) y Firebase Cloud Messaging para notificaciones push entre roles.

---

## 3. Diagramas de Secuencia

A continuación se presentan los diagramas de secuencia de los flujos principales del sistema.

### 3.1 Inicio de Sesión (Login)

```mermaid
sequenceDiagram
    actor U as Usuario
    participant S as LoginScreen
    participant AB as AuthBloc
    participant AS as AuthServices
    participant SS as SecureStorage
    participant API as Backend API
    participant DB as MySQL

    U->>S: Ingresa email y contraseña
    S->>AB: LoginEvent(email, password)
    AB->>AB: emit(LoadingAuthState)
    AB->>AS: loginController(email, password)
    AS->>API: POST /api/login-email-id {email, password}
    API->>DB: SELECT id, email, passwordd FROM users WHERE email = ?
    DB-->>API: Resultado de consulta
    API->>API: bcrypt.compareSync(password, hash)
    
    alt Credenciales válidas
        API->>API: generarJsonWebToken(userId)
        API-->>AS: {resp: true, token, user}
        AS-->>AB: ResponseLogin(resp: true)
        AB->>SS: deleteSecureStorage()
        AB->>SS: persistenToken(token)
        AB->>AB: updateNotificationToken()
        AB->>AB: emit(AuthState con user y rolId)
        AB-->>S: Estado actualizado
        S-->>U: Redirige según rol (Cliente/Admin/Delivery)
    else Credenciales inválidas
        API-->>AS: {resp: false, msg: "Wrong Credentials"}
        AS-->>AB: ResponseLogin(resp: false)
        AB->>AB: emit(FailureAuthState(error))
        AB-->>S: Estado de error
        S-->>U: Muestra mensaje de error
    end
```

### 3.2 Verificación Automática de Sesión (Check Login)

```mermaid
sequenceDiagram
    actor U as Usuario
    participant CS as CheckingLoginScreen
    participant AB as AuthBloc
    participant SS as SecureStorage
    participant AS as AuthServices
    participant API as Backend API

    U->>CS: Abre la aplicación
    CS->>AB: CheckLoginEvent()
    AB->>AB: emit(LoadingAuthState)
    AB->>SS: readToken()

    alt Token existe en storage
        SS-->>AB: token
        AB->>AS: renewLoginController()
        AS->>API: GET /api/renew-token-login (header: xx-token)
        API->>API: validateToken middleware
        
        alt Token JWT válido
            API->>API: generarJsonWebToken(uidPerson)
            API-->>AS: {resp: true, token, user}
            AS-->>AB: ResponseLogin(resp: true)
            AB->>SS: persistenToken(nuevoToken)
            AB->>AB: emit(AuthState con user y rolId)
            AB-->>CS: Usuario autenticado
            CS-->>U: Redirige a pantalla según rol
        else Token JWT expirado/inválido
            API-->>AS: {resp: false}
            AS-->>AB: ResponseLogin(resp: false)
            AB->>AB: emit(LogOutAuthState)
            AB-->>CS: No autenticado
            CS-->>U: Redirige a IntroScreen / Login
        end
    else No hay token
        SS-->>AB: null
        AB->>AB: emit(LogOutAuthState)
        AB-->>CS: No autenticado
        CS-->>U: Redirige a IntroScreen / Login
    end
```

### 3.3 Registro de Cliente

```mermaid
sequenceDiagram
    actor U as Usuario
    participant RS as RegisterClientScreen
    participant UB as UserBloc
    participant US as UserServices
    participant PN as PushNotification
    participant API as Backend API
    participant DB as MySQL

    U->>RS: Completa formulario (nombre, apellido, teléfono, email, password, foto)
    U->>RS: Presiona botón de registro
    RS->>PN: getNotificationToken()
    PN-->>RS: nToken (Firebase token)
    RS->>UB: Dispara evento de registro
    UB->>US: registerClient(name, lastname, phone, image, email, password, nToken)
    US->>API: POST /api/register-client (Multipart: campos + imagen)
    API->>DB: SELECT email FROM users WHERE email = ?
    
    alt Email no existe
        DB-->>API: []
        API->>API: bcrypt.hashSync(password, salt)
        API->>DB: CALL SP_REGISTER_USER(username, email, hashedPassword)
        DB-->>API: OK
        API-->>US: {resp: true, msg: "Usuario creado con éxito"}
        US-->>UB: ResponseDefault(resp: true)
        UB-->>RS: Registro exitoso
        RS-->>U: Muestra confirmación, redirige a Login
    else Email ya existe
        DB-->>API: [email existente]
        API-->>US: {resp: false, msg: "Email already exists"}
        US-->>UB: ResponseDefault(resp: false)
        UB-->>RS: Error
        RS-->>U: Muestra mensaje "Email ya existe"
    end
```

### 3.4 Creación de un Nuevo Pedido (Flujo Completo de Compra)

```mermaid
sequenceDiagram
    actor C as Cliente
    participant CS as CartScreen
    participant COS as CheckOutScreen
    participant OB as OrdersBloc
    participant OS as OrdersServices
    participant US as UserServices
    participant PN as PushNotification
    participant API as Backend API
    participant DB as MySQL

    C->>CS: Revisa productos en el carrito
    C->>COS: Procede al checkout
    C->>COS: Selecciona dirección y método de pago
    C->>COS: Confirma el pedido
    COS->>OB: OnAddNewOrdersEvent(uidAddress, total, typePayment, products)
    OB->>OB: emit(LoadingOrderState)
    OB->>OS: addNewOrders(uidAddress, total, typePayment, products)
    OS->>API: POST /api/add-new-orders (JSON: dirección, pago, total, productos)
    API->>DB: INSERT INTO orderBuy (user_id, receipt, amount)
    DB-->>API: insertId
    API->>DB: INSERT INTO orderDetails (orderBuy_id, product_id, quantity, price) [por cada producto]
    DB-->>API: OK
    
    alt Pedido creado exitosamente
        API-->>OS: {resp: true}
        OS-->>OB: ResponseDefault(resp: true)
        OB->>US: getAdminsNotificationToken()
        US->>API: GET /api/get-admins-notification-token
        API->>DB: Consulta tokens de administradores
        DB-->>API: Lista de tokens
        API-->>US: [token1, token2, ...]
        US-->>OB: listTokens
        OB->>PN: sendNotificationMultiple(listTokens, data, "Successful purchase", "You have a new order")
        PN->>PN: POST a FCM con lista de tokens
        OB->>OB: emit(SuccessOrdersState)
        OB-->>COS: Pedido exitoso
        COS-->>C: Muestra confirmación de compra
    else Error al crear pedido
        API-->>OS: {resp: false, msg: "error"}
        OS-->>OB: ResponseDefault(resp: false)
        OB->>OB: emit(FailureOrdersState(error))
        OB-->>COS: Error
        COS-->>C: Muestra mensaje de error
    end
```

### 3.5 Despacho de Pedido (Admin asigna repartidor)

```mermaid
sequenceDiagram
    actor A as Administrador
    participant ODS as OrderDetailsScreen
    participant OB as OrdersBloc
    participant OS as OrdersServices
    participant PN as PushNotification
    participant API as Backend API
    participant DB as MySQL
    actor D as Repartidor

    A->>ODS: Selecciona pedido pendiente
    A->>ODS: Selecciona repartidor disponible
    A->>ODS: Confirma despacho
    ODS->>OB: OnUpdateStatusOrderToDispatchedEvent(idOrder, idDelivery, notificationTokenDelivery)
    OB->>OB: emit(LoadingOrderState)
    OB->>OS: updateStatusOrderToDispatched(idOrder, idDelivery)
    OS->>API: PUT /api/update-status-order-dispatched {idOrder, idDelivery}
    API->>DB: UPDATE orden SET status='DISPATCHED', delivery_id=?
    DB-->>API: OK
    
    alt Actualización exitosa
        API-->>OS: {resp: true}
        OS-->>OB: ResponseDefault(resp: true)
        OB->>PN: sendNotification(notificationTokenDelivery, data, "Assigned order", "New order assigned")
        PN->>PN: POST a FCM con token del repartidor
        PN-->>D: Notificación push: "Nueva orden asignada"
        OB->>OB: emit(SuccessOrdersState)
        OB-->>ODS: Despacho exitoso
        ODS-->>A: Actualiza lista de pedidos
    else Error
        API-->>OS: {resp: false, msg: "error"}
        OS-->>OB: ResponseDefault(resp: false)
        OB->>OB: emit(FailureOrdersState(error))
        ODS-->>A: Muestra error
    end
```

### 3.6 Pedido en Camino (Repartidor inicia entrega)

```mermaid
sequenceDiagram
    actor D as Repartidor
    participant OWS as OrderOnWayScreen
    participant OB as OrdersBloc
    participant OS as OrdersServices
    participant GEO as Geolocator
    participant API as Backend API
    participant DB as MySQL

    D->>OWS: Confirma inicio de entrega
    OWS->>GEO: getCurrentPosition()
    GEO-->>OWS: LatLng(latitude, longitude)
    OWS->>OB: OnUpdateStatusOrderOnWayEvent(idOrder, locationDelivery)
    OB->>OB: emit(LoadingOrderState)
    OB->>OS: updateOrderStatusOnWay(idOrder, latitude, longitude)
    OS->>API: PUT /api/update-status-order-on-way/{idOrder} {latitude, longitude}
    API->>DB: UPDATE orden SET status='ON WAY', lat=?, lng=?
    DB-->>API: OK
    
    alt Actualización exitosa
        API-->>OS: {resp: true}
        OS-->>OB: ResponseDefault(resp: true)
        OB->>OB: emit(SuccessOrdersState)
        OB-->>OWS: Estado actualizado
        OWS-->>D: Muestra mapa con ruta al destino
    else Error
        API-->>OS: {resp: false}
        OB->>OB: emit(FailureOrdersState)
        OWS-->>D: Muestra error
    end
```

### 3.7 Pedido Entregado

```mermaid
sequenceDiagram
    actor D as Repartidor
    participant ODS as OrderDeliveredScreen
    participant OB as OrdersBloc
    participant OS as OrdersServices
    participant API as Backend API
    participant DB as MySQL

    D->>ODS: Confirma entrega del pedido
    ODS->>OB: OnUpdateStatusOrderDeliveredEvent(idOrder)
    OB->>OB: emit(LoadingOrderState)
    OB->>OS: updateOrderStatusDelivered(idOrder)
    OS->>API: PUT /api/update-status-order-delivered/{idOrder}
    API->>DB: UPDATE orden SET status='DELIVERED'
    DB-->>API: OK
    
    alt Actualización exitosa
        API-->>OS: {resp: true}
        OS-->>OB: ResponseDefault(resp: true)
        OB->>OB: emit(SuccessOrdersState)
        OB-->>ODS: Entrega confirmada
        ODS-->>D: Redirige a lista de pedidos
    else Error
        API-->>OS: {resp: false}
        OB->>OB: emit(FailureOrdersState)
        ODS-->>D: Muestra error
    end
```

### 3.8 Gestión de Productos (Admin — Agregar Producto)

```mermaid
sequenceDiagram
    actor A as Administrador
    participant APS as AddNewProductScreen
    participant PB as ProductsBloc
    participant PS as ProductsServices
    participant API as Backend API
    participant DB as MySQL

    A->>APS: Completa formulario (nombre, descripción, precio, imágenes, categoría)
    A->>APS: Presiona guardar
    APS->>PB: Evento de agregar producto
    PB->>PS: addNewProduct(name, description, price, images, category)
    PS->>API: POST /api/add-new-products (Multipart: campos + imágenes)
    API->>API: Multer guarda imágenes en src/Uploads/Products/
    API->>DB: INSERT INTO Products (nameProduct, description, ..., picture, category_id)
    DB-->>API: OK
    
    alt Producto creado
        API-->>PS: {resp: true, msg: "Product Added"}
        PS-->>PB: ResponseDefault(resp: true)
        PB-->>APS: Éxito
        APS-->>A: Muestra confirmación
    else Error
        API-->>PS: {resp: false, msg: "error"}
        PS-->>PB: ResponseDefault(resp: false)
        PB-->>APS: Error
        APS-->>A: Muestra mensaje de error
    end
```

### 3.9 Cálculo de Ruta con MapBox (Delivery)

```mermaid
sequenceDiagram
    actor D as Repartidor
    participant MDS as MapDeliveryScreen
    participant MDB as MapDeliveryBloc
    participant MBS as MapBoxServices
    participant MB as MapBox API

    D->>MDS: Abre mapa de entrega
    MDS->>MDB: Evento con coordenadas origen y destino
    MDB->>MBS: getCoordsOriginAndDestinationDelivery(origin, destination)
    MBS->>MB: GET /directions/v5/mapbox/driving/{coords}?access_token=...&language=es
    MB-->>MBS: DrivingResponse (rutas, geometría polyline, distancia, duración)
    MBS-->>MDB: DrivingResponse
    MDB->>MDB: Decodifica polyline y genera Polyline en mapa
    MDB-->>MDS: Estado con ruta trazada
    MDS-->>D: Muestra mapa con ruta, marcadores origen/destino
```

### 3.10 Notificaciones Push (Firebase Cloud Messaging)

```mermaid
sequenceDiagram
    participant App as App Flutter
    participant PN as PushNotification Service
    participant FM as FirebaseMessaging
    participant FCM as Firebase Cloud Messaging
    participant FLN as FlutterLocalNotifications

    Note over App,FLN: Inicialización (main.dart)
    App->>FM: Firebase.initializeApp()
    App->>PN: initNotifacion()
    PN->>FLN: createNotificationChannel("high_importance_channel")
    PN->>FM: setForegroundNotificationPresentationOptions(alert, badge, sound)
    App->>PN: onMessagingListener()
    PN->>FM: getInitialMessage() [app abierta desde notificación]
    PN->>FM: onMessage.listen() [app en primer plano]
    PN->>FM: onMessageOpenedApp.listen() [app en segundo plano]

    Note over App,FLN: Recepción de notificación (app en primer plano)
    FCM-->>FM: RemoteMessage(title, body)
    FM-->>PN: onMessage callback
    PN->>FLN: show(title, body, AndroidNotificationDetails)
    FLN-->>App: Muestra notificación local

    Note over App,FLN: Envío de notificación (ej: nuevo pedido)
    App->>PN: sendNotificationMultiple(tokens, data, title, body)
    PN->>FCM: POST https://fcm.googleapis.com/fcm/send {registration_ids, notification, data}
    FCM-->>FCM: Distribuye a dispositivos registrados
```

---

## 4. Ciclo de Vida de un Pedido

El sistema maneja un flujo de estados para cada pedido que involucra los tres roles:

```
PAID (Cliente crea el pedido)
  │
  ▼
DISPATCHED (Admin asigna repartidor)
  │
  ▼
ON WAY (Repartidor inicia entrega, envía ubicación)
  │
  ▼
DELIVERED (Repartidor confirma entrega)
```

En cada transición de estado se actualizan los datos en la base de datos MySQL y se envían notificaciones push a los actores relevantes mediante Firebase Cloud Messaging.

---

## 5. Seguridad y Autenticación

El sistema implementa autenticación basada en JWT con las siguientes características:

- Las contraseñas se almacenan hasheadas con bcrypt en la base de datos.
- El backend genera tokens JWT con 24 horas de expiración al hacer login.
- El frontend almacena el token en Flutter Secure Storage (cifrado en el dispositivo).
- Cada petición autenticada envía el token en el header HTTP `xx-token`.
- El middleware `ValidateToken` del backend verifica y decodifica el token, extrayendo el `uidPerson` para identificar al usuario en las consultas a la base de datos.
- Al iniciar la aplicación, se verifica si existe un token almacenado y se renueva automáticamente antes de expirar.

---

## 6. Servicios Externos Integrados

| Servicio | Uso | Configuración |
|----------|-----|---------------|
| Google Maps SDK | Visualización de mapas, marcadores, seguimiento de ubicación | API Key en `google_services.dart` y `AndroidManifest.xml` |
| MapBox Directions API | Cálculo de rutas de entrega (polyline, distancia, duración) | API Key en `MapBoxServices` |
| Firebase Cloud Messaging | Notificaciones push entre roles (cliente, admin, repartidor) | Server Key en `PushNotification`, `google-services.json` en Android |
| Geolocator + Geocoding | Obtención de ubicación del dispositivo y geocodificación inversa | Permisos en manifest y configuración del plugin |
| Stripe (modelo de pagos) | Procesamiento de pagos con tarjeta | PaymentIntent y configuración en PaymentsBloc |

---

## 7. Pantallas Principales por Rol

### Cliente
- Home con catálogo y carrusel de productos destacados
- Búsqueda de productos (por nombre y por categoría)
- Detalle de producto con imágenes
- Carrito de compras
- Selección de dirección de entrega (con mapa)
- Selección de método de pago
- Checkout y confirmación
- Historial de pedidos
- Seguimiento de pedido en mapa en tiempo real
- Perfil (edición, cambio de contraseña, foto, direcciones)

### Administrador
- Dashboard de órdenes por estado
- Detalle de orden con asignación de repartidor
- Gestión de categorías (agregar, eliminar)
- Gestión de productos (agregar, activar/desactivar, eliminar)
- Gestión de repartidores (registrar nuevos)

### Repartidor (Delivery)
- Lista de pedidos asignados
- Detalle de pedido con información del cliente
- Mapa con ruta de entrega (MapBox)
- Confirmación de inicio de entrega (envía ubicación)
- Confirmación de entrega completada

---

## 8. Configuración para Ejecución

Para ejecutar el proyecto es necesario:

1. **Backend:** Configurar las variables de entorno (`.env`) con el puerto del servidor y la clave JWT. Configurar la conexión a MySQL en `DataBase.js` (host, usuario, contraseña, nombre de base de datos). Ejecutar `npm install` y luego `npm run dev`.

2. **Frontend:** Cambiar la IP del servidor en `lib/data/env/environment.dart` apuntando al backend. Configurar la API Key de Google Maps en `google_services.dart` y en `AndroidManifest.xml`. Configurar la API Key de MapBox en `map_box_services.dart`. Agregar el archivo `google-services.json` de Firebase en `android/app/`. Configurar la Server Key de Cloud Messaging en `push_notification.dart`. Ejecutar `flutter clean` y luego `flutter run`.

---

*Reporte generado — Mayo 2026*
