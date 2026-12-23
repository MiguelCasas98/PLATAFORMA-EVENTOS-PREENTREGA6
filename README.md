# Plataforma de Eventos e Inscripciones - Pre-Entrega 6

## Descripción

Proyecto backend desarrollado para la Plataforma de Eventos e Inscripciones.

Esta pre-entrega incorpora la entidad central del sistema: los eventos.

La API permite crear, consultar, listar, actualizar y cancelar eventos, aplicando validaciones de negocio y controles de autorización según el rol del usuario y la propiedad del recurso.

El sistema utiliza Passport.js, JWT y cookies HTTP Only para autenticar usuarios y proteger las operaciones que requieren permisos.

Además, incorpora filtros avanzados, paginación y ordenamiento para consultar eventos.

---

## Tecnologías utilizadas

- Node.js
- Express
- JavaScript
- ESM (import/export)
- MongoDB Atlas
- Mongoose
- Passport.js
- passport-local
- passport-jwt
- JSON Web Token (JWT)
- bcrypt
- cookie-parser
- dotenv

---

# Arquitectura del proyecto

El proyecto utiliza una arquitectura organizada en capas.

### Routes

Definen los endpoints y aplican los middlewares de autenticación y autorización.

### Controllers

Reciben las solicitudes HTTP, llaman a los servicios y construyen las respuestas.

### Services

Contienen las reglas de negocio y las validaciones correspondientes.

### Repositories

Centralizan las operaciones de acceso a datos utilizadas por los servicios.

### DAO

Realizan las operaciones de persistencia utilizando los modelos de Mongoose.

### Models

Definen los esquemas y las restricciones de los documentos almacenados en MongoDB.

### Middlewares

Controlan la autenticación y los permisos de acceso.

---

# Estructura del proyecto

```text
src/
├── app.js
├── server.js
├── config/
│   ├── config.js
│   ├── db.js
│   └── passport.config.js
├── controllers/
│   ├── events.controller.js
│   └── sessions.controller.js
├── dao/
│   ├── events.dao.js
│   └── users.dao.js
├── middlewares/
│   ├── auth.middleware.js
│   └── authorize.middleware.js
├── models/
│   ├── Event.js
│   ├── Session.js
│   └── User.js
├── repositories/
│   ├── events.repository.js
│   └── users.repository.js
├── routes/
│   ├── events.router.js
│   └── sessions.router.js
├── services/
│   ├── EventService.js
│   └── Sessions.service.js
└── utils/
    ├── hash.js
    └── jwt.js

.env.example
.gitignore
package.json
package-lock.json
README.md
```

---

# Instalación

Clonar el repositorio:

```bash
git clone https://github.com/MiguelCasas98/PLATAFORMA-EVENTOS-PREENTREGA6.git
```

Ingresar a la carpeta del proyecto:

```bash
cd PLATAFORMA-EVENTOS-PREENTREGA6
```

Instalar las dependencias:

```bash
npm install
```

---

# Variables de entorno

Crear un archivo `.env` basado en `.env.example`.

Variables necesarias:

```env
PORT=8080
NODE_ENV=development
MONGO_URL=URI_DE_CONEXION_MONGODB
JWT_SECRET=CLAVE_SECRETA
JWT_EXPIRES_IN=1h
```

### Descripción

- PORT: puerto donde se ejecuta el servidor.
- NODE_ENV: entorno de ejecución.
- MONGO_URL: conexión a MongoDB.
- JWT_SECRET: clave utilizada para firmar los tokens.
- JWT_EXPIRES_IN: tiempo de expiración del JWT.

El archivo `.env` no debe subirse al repositorio.

---

# Ejecución del proyecto

Iniciar el servidor:

```bash
npm start
```

El servidor se ejecuta en el puerto configurado mediante la variable de entorno `PORT`.

---

# Autenticación

La autenticación se implementa utilizando Passport.js y JWT.

El sistema dispone de tres estrategias principales.

### register

Permite registrar nuevos usuarios.

Funciones principales:

- Validar los datos del registro.
- Normalizar el correo electrónico.
- Verificar que el usuario no exista.
- Hashear la contraseña mediante bcrypt.
- Crear el usuario en MongoDB.
- Asignar el rol inicial `user`.

### login

Permite autenticar usuarios registrados.

Funciones principales:

- Buscar el usuario por correo electrónico.
- Comparar la contraseña mediante bcrypt.
- Rechazar credenciales incorrectas.
- Generar un JWT cuando la autenticación es exitosa.

### current

Valida el JWT recibido mediante la cookie `currentUser`.

Permite recuperar los datos del usuario autenticado y dejarlos disponibles en `req.user`.

---

# JWT y cookies

El JWT contiene los siguientes datos:

```json
{
  "id": "ID_DEL_USUARIO",
  "email": "usuario@test.com",
  "role": "user"
}
```

El token se firma utilizando `JWT_SECRET`.

La autenticación utiliza una cookie llamada:

```text
currentUser
```

La cookie se configura con:

- httpOnly: true
- sameSite: lax
- secure: habilitado en producción
- maxAge: 3600000

La autenticación se realiza sin sesiones de servidor mediante Passport.

---

# Sistema de roles

El sistema contempla tres roles.

### user

Puede:

- Consultar el listado público de eventos.
- Consultar eventos por identificador.

No puede:

- Crear eventos.
- Actualizar eventos.
- Cambiar el estado de eventos.

### organizer

Puede:

- Consultar eventos.
- Crear eventos.
- Actualizar eventos propios.
- Cambiar el estado de eventos propios.

No puede:

- Modificar eventos pertenecientes a otros organizadores.
- Cambiar el estado de eventos ajenos.

### admin

Puede:

- Consultar eventos.
- Crear eventos.
- Actualizar eventos de cualquier organizador.
- Cambiar el estado de eventos de cualquier organizador.

Los administradores también deben respetar las restricciones de negocio correspondientes a los eventos cancelados.

---
# Matriz de permisos

| Operación | user | organizer | admin |
|---|---|---|---|
| Listar eventos | Permitido | Permitido | Permitido |
| Consultar evento por ID | Permitido | Permitido | Permitido |
| Crear evento | Denegado | Permitido | Permitido |
| Actualizar evento propio | Denegado | Permitido | Permitido |
| Actualizar evento ajeno | Denegado | Denegado | Permitido |
| Cambiar estado de evento propio | Denegado | Permitido | Permitido |
| Cambiar estado de evento ajeno | Denegado | Denegado | Permitido |
| Eliminar físicamente eventos | No disponible | No disponible | No disponible |

---

# Modelo Event

El modelo `Event` representa los eventos de la plataforma.

### Campos

| Campo | Tipo | Restricción |
|---|---|---|
| title | String | Obligatorio |
| description | String | Obligatorio |
| category | String | Obligatorio |
| date | Date | Obligatorio |
| location | String | Obligatorio |
| capacity | Number | Mayor que cero |
| price | Number | Mayor o igual a cero |
| status | String | Valores permitidos |
| organizer | ObjectId | Referencia obligatoria a User |

El esquema utiliza timestamps para registrar las fechas de creación y actualización.

### Estados permitidos

```text
draft
published
cancelled
finished
```

El estado inicial de un evento es:

```text
draft
```

### Relación con User

El campo `organizer` almacena una referencia ObjectId al usuario que creó el evento.

No se almacena el objeto completo del usuario dentro del evento.

---

# Endpoints de eventos

## POST /api/events

Crea un nuevo evento.

### Acceso

Requiere autenticación.

Roles permitidos:

- organizer
- admin

### Body de ejemplo

```json
{
  "title": "Workshop de Node.js",
  "description": "Introducción al desarrollo backend",
  "category": "workshop",
  "date": "2030-06-15T15:00:00.000Z",
  "location": "Buenos Aires",
  "capacity": 50,
  "price": 0
}
```

### Reglas

- La fecha debe ser válida y futura.
- La capacidad debe ser mayor que cero.
- El precio no puede ser negativo.
- El organizador se asigna automáticamente desde `req.user.id`.
- El cliente no puede elegir otro organizador mediante el Body.

### Respuestas

```text
201 Created
400 Bad Request
401 Unauthorized
403 Forbidden
```

---

## GET /api/events

Obtiene un listado de eventos.

### Acceso

Público.

No requiere autenticación.

### Filtros disponibles

- status
- category
- location
- dateFrom
- dateTo

### Paginación

- page
- limit

### Ordenamiento

- sort

### Ejemplo

```http
GET /api/events?status=published&category=workshop&page=2&limit=5
```

### Parámetros por defecto

```text
page = 1
limit = 10
sort = date
```

### Respuesta

```json
{
  "status": "success",
  "payload": {
    "data": [],
    "page": 2,
    "limit": 5,
    "total": 1,
    "totalPages": 1
  }
}
```

### Validación de paginación

Los parámetros `page` y `limit` deben ser números enteros mayores que cero.

Cuando son inválidos, la API responde:

```text
400 Bad Request
```

---

## GET /api/events/:id

Consulta un evento mediante su identificador.

### Acceso

Público.

### Respuestas

```text
200 OK
404 Not Found
```

Cuando el evento no existe, la API devuelve:

```json
{
  "status": "error",
  "error": "Event not found"
}
```

---

## PUT /api/events/:id

Actualiza un evento existente.

### Acceso

Requiere autenticación.

Roles permitidos:

- organizer
- admin

### Reglas

- El organizador solamente puede modificar eventos propios.
- El administrador puede modificar eventos de otros organizadores.
- No se pueden modificar eventos cancelados.
- No se puede modificar el campo `organizer`.
- La capacidad debe ser mayor que cero.
- El precio no puede ser negativo.
- Las fechas actualizadas deben ser válidas y futuras.

### Body de ejemplo

```json
{
  "title": "Workshop de Node.js actualizado"
}
```

### Respuestas

```text
200 OK
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
```

---

## PATCH /api/events/:id/status

Modifica el estado de un evento.

### Acceso

Requiere autenticación.

Roles permitidos:

- organizer
- admin

### Body de ejemplo

```json
{
  "status": "published"
}
```

### Estados válidos

```text
draft
published
cancelled
finished
```

### Reglas

- El organizador solamente puede modificar el estado de eventos propios.
- El administrador puede modificar el estado de eventos ajenos.
- No se pueden modificar eventos cancelados.
- No se pueden publicar eventos finalizados.
- No se pueden publicar eventos cuya fecha ya pasó.
- No se aceptan estados fuera de los valores definidos.

### Respuestas

```text
200 OK
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
```

---

# Cancelación de eventos

La cancelación se realiza mediante un cambio de estado.

Endpoint:

```http
PATCH /api/events/:id/status
```

Body:

```json
{
  "status": "cancelled"
}
```

La cancelación no elimina físicamente el documento de MongoDB.

Una vez cancelado, el evento permanece almacenado con estado `cancelled`.

No se permite modificar nuevamente un evento cancelado.

---

# Validaciones de negocio

Las validaciones se implementan en la capa `services`.

### Fecha

No se permite crear eventos con fechas pasadas.

Tampoco se permite actualizar un evento asignándole una fecha pasada.

### Capacidad

La capacidad debe ser mayor que cero.

Ejemplo inválido:

```json
{
  "capacity": 0
}
```

### Precio

El precio debe ser mayor o igual a cero.

Ejemplo inválido:

```json
{
  "price": -10
}
```

### Estados

Solamente se aceptan:

```text
draft
published
cancelled
finished
```

### Eventos cancelados

Los eventos cancelados no pueden modificarse.

### Publicación

No se permite publicar eventos finalizados ni eventos cuya fecha ya pasó.

### Propiedad del evento

Un organizador no puede modificar eventos pertenecientes a otro usuario.

Los administradores pueden modificar eventos ajenos respetando las validaciones de negocio.

---
# Arquitectura DAO y Repository

El acceso a los datos de eventos se organiza mediante las siguientes capas:

```text
EventsController
       |
       v
EventService
       |
       v
EventsRepository
       |
       v
EventsDAO
       |
       v
EventModel
       |
       v
MongoDB
```

### EventsController

Gestiona las solicitudes y respuestas HTTP.

### EventService

Implementa las validaciones y reglas de negocio.

### EventsRepository

Delega las operaciones de persistencia al DAO.

### EventsDAO

Realiza las operaciones mediante Mongoose.

Métodos implementados:

```js
findById(id)
create(data)
update(id, data)
count(query)
findAll(query, sort, skip, limit)
save(event)
```

Esta separación permite mantener la lógica de negocio independiente del acceso directo a la base de datos.

---

# Middlewares

## auth.middleware.js

Utiliza Passport para autenticar solicitudes mediante la estrategia `current`.

```js
export const auth = passport.authenticate("current", {
  session: false
});
```

Cuando la autenticación falla, la solicitud es rechazada.

---

## authorize.middleware.js

Controla los permisos según el rol del usuario.

Ejemplo:

```js
authorize("organizer", "admin")
```

Si el usuario no posee uno de los roles permitidos, responde:

```text
403 Forbidden
```

---

# Endpoints de autenticación

## POST /api/sessions/register

Registra un usuario.

### Body

```json
{
  "first_name": "Ana",
  "last_name": "Pérez",
  "email": "ana@mail.com",
  "password": "Secreta123"
}
```

### Respuesta exitosa

```text
201 Created
```

El usuario recibe inicialmente el rol `user`.

---

## POST /api/sessions/login

Autentica un usuario registrado.

### Body

```json
{
  "email": "ana@mail.com",
  "password": "Secreta123"
}
```

### Respuesta exitosa

```json
{
  "status": "success",
  "message": "Login correcto"
}
```

El servidor genera la cookie `currentUser`.

---

## GET /api/sessions/current

Devuelve los datos del usuario autenticado.

### Respuesta exitosa

```json
{
  "status": "success",
  "payload": {
    "id": "ID_DEL_USUARIO",
    "email": "ana@mail.com",
    "role": "user"
  }
}
```

---

## POST /api/sessions/logout

Finaliza la sesión eliminando la cookie de autenticación.

### Respuesta exitosa

```json
{
  "status": "success",
  "message": "Sesión cerrada"
}
```

---

# Códigos HTTP utilizados

| Código | Significado |
|---|---|
| 200 | Operación exitosa |
| 201 | Recurso creado correctamente |
| 400 | Error de validación |
| 401 | Usuario no autenticado |
| 403 | Usuario sin permisos |
| 404 | Recurso no encontrado |
| 500 | Error interno del servidor |

---

# Casos de prueba de la Pre-Entrega 6

Las pruebas se realizaron utilizando Postman.

## Caso 1: Crear evento con rol user

### Resultado

```text
403 Forbidden
```

El usuario común no puede crear eventos.

Estado: APROBADO.

---

## Caso 2: Crear evento con fecha pasada

### Resultado

```text
400 Bad Request
```

Mensaje:

```text
No se pueden crear eventos con fecha pasada
```

Estado: APROBADO.

---

## Caso 3: Crear evento con capacidad cero

### Resultado

```text
400 Bad Request
```

Mensaje:

```text
La capacidad debe ser mayor que cero
```

Estado: APROBADO.

---

## Caso 4: Organizador modifica evento propio

### Resultado

```text
200 OK
```

El organizador puede modificar un evento de su propiedad.

Estado: APROBADO.

---

## Caso 5: Organizador modifica evento ajeno

### Resultado

```text
403 Forbidden
```

El sistema impide modificar eventos pertenecientes a otro organizador.

Estado: APROBADO.

---

## Caso 6: Administrador modifica evento ajeno

### Resultado

```text
200 OK
```

El administrador puede modificar eventos pertenecientes a otros organizadores.

Estado: APROBADO.

---

## Caso 7: Modificar un evento cancelado

Se canceló un evento y posteriormente se intentó cambiar su estado a `published`.

### Resultado

```text
400 Bad Request
```

El sistema rechazó la modificación.

Estado: APROBADO.

---

## Caso 8: Listado con filtros y paginación

Petición:

```http
GET /api/events?status=published&category=workshop&page=2&limit=5
```

### Resultado

```text
200 OK
```

Respuesta obtenida:

```json
{
  "status": "success",
  "payload": {
    "data": [],
    "page": 2,
    "limit": 5,
    "total": 1,
    "totalPages": 1
  }
}
```

La segunda página está vacía porque solamente existe un evento que coincide con los filtros utilizados.

Estado: APROBADO.

---

## Caso 9: Consultar evento inexistente

Petición:

```http
GET /api/events/000000000000000000000000
```

### Resultado

```text
404 Not Found
```

Estado: APROBADO.

---

# Resumen de pruebas

| Caso | Resultado |
|---|---|
| Crear evento con rol user | APROBADO |
| Crear evento con fecha pasada | APROBADO |
| Crear evento con capacidad cero | APROBADO |
| Modificar evento propio | APROBADO |
| Modificar evento ajeno | APROBADO |
| Admin modifica evento ajeno | APROBADO |
| Modificar evento cancelado | APROBADO |
| Listado con filtros y paginación | APROBADO |
| Consultar evento inexistente | APROBADO |

Total de casos obligatorios:

```text
9 de 9 aprobados
```

---

# Consideraciones de seguridad

- Las contraseñas se almacenan mediante bcrypt.
- Passport.js centraliza la autenticación.
- Los JWT se firman mediante una clave secreta.
- La autenticación utiliza cookies HTTP Only.
- Los permisos se verifican según el rol del usuario.
- Los organizadores no pueden modificar eventos ajenos.
- Los administradores pueden gestionar eventos de otros organizadores.
- Los eventos cancelados no se eliminan físicamente.
- Las reglas de negocio se implementan en los servicios.
- No se incluyen credenciales en el código fuente.
- El archivo `.env` no debe publicarse.
- La carpeta `node_modules` no debe subirse al repositorio.

---

# Entrega

La entrega se realiza mediante un repositorio público de GitHub.

El repositorio debe incluir:

```text
README.md
package.json
package-lock.json
.gitignore
.env.example
src/
```

No deben incluirse:

```text
.env
node_modules/
```

---

# Conclusión

La Pre-Entrega 6 incorpora la lógica central de eventos de la Plataforma de Eventos e Inscripciones.

Se implementaron:

- Modelo Event con validaciones.
- Asociación de eventos con organizadores.
- Creación de eventos.
- Consulta de eventos.
- Actualización de eventos.
- Cancelación lógica de eventos.
- Autenticación mediante Passport.js y JWT.
- Autorización basada en roles.
- Control de propiedad de recursos.
- Validaciones de negocio.
- Filtros avanzados.
- Paginación.
- Ordenamiento.
- Separación de responsabilidades mediante Controllers, Services, Repositories y DAO.

Los nueve casos de prueba obligatorios establecidos en la consigna fueron ejecutados satisfactoriamente.

El proyecto queda preparado para incorporar posteriormente funcionalidades de inscripciones, tickets, control de cupos y notificaciones.