# API

Hay dos APIs, y ambas reciben y devuelven JSON:

- **Usuarios:** `http://127.0.0.1:8000/usuarios`
- **Tickets:** `http://127.0.0.1:8001/tickets`

Salvo el login, todas las rutas necesitan la cabecera `Authorization: Bearer <token>`. Hay peticiones listas para probar en [`endpoints.http`](../endpoints.http).

## Usuarios

| Método y ruta | Acceso | Qué hace |
|---|---|---|
| `POST /login` | Público | Inicia sesión y devuelve el token |
| `POST /logout` | Con sesión | Borra el token |
| `GET /profile` | Con sesión | Devuelve los datos propios |
| `GET /validate-token` | Con sesión | Confirma que el token es válido y devuelve el usuario |
| `POST /register` | Admin | Crea una cuenta |
| `GET /all` | Admin | Lista los usuarios |
| `GET /{id}` | Admin | Devuelve un usuario |
| `PUT /{id}` | Admin | Cambia los campos enviados |
| `DELETE /{id}` | Admin | Elimina un usuario sin tickets ni comentarios |

### `POST /login`

```json
{ "email": "admin1@example.com", "password": "password123" }
```

Respuesta `200`:

```json
{
  "message": "Login exitoso.",
  "token": "64 caracteres hexadecimales",
  "user": { "id": 3, "name": "Carlos Admin", "email": "admin1@example.com", "role": "admin" },
  "status": 200
}
```

### `POST /register`

Todos los campos son obligatorios. `role` puede ser `gestor` o `admin`.

```json
{ "name": "Juan Pérez", "email": "juan@example.com", "password": "123456", "role": "gestor" }
```

Responde `201` con el usuario creado, `400` si falta un campo o el rol no es válido y `409` si el correo ya existe.

### `PUT /{id}`

Admite `name`, `email`, `role` y `password`, todos opcionales. Los que no se envían no cambian.

## Tickets

| Método y ruta | Acceso | Qué hace |
|---|---|---|
| `POST /create` | Gestor | Crea un ticket |
| `GET /mine` | Gestor | Lista los tickets propios |
| `GET /all` | Admin | Lista todos los tickets |
| `GET /search` | Admin | Busca por estado, creador o responsable |
| `GET /{id}` | Admin o gestor creador | Devuelve el ticket con su historial |
| `PUT /{id}/assign` | Admin | Asigna el ticket a un administrador |
| `PUT /{id}/estado` | Admin | Cambia el estado y el responsable |
| `GET /{id}/actividades` | Admin | Devuelve el historial en orden cronológico |
| `POST /{id}/comentarios` | Admin o gestor creador | Añade un comentario |
| `POST /{id}/actividad` | Admin o gestor creador | Hace lo mismo que `/comentarios`; la web no lo usa |

### Datos que se envían

| Ruta | Cuerpo |
|---|---|
| `POST /create` | `{ "titulo": "...", "descripcion": "..." }` |
| `PUT /{id}/assign` | `{ "admin_id": 3 }` |
| `PUT /{id}/estado` | `{ "estado": "en_progreso" }` |
| `POST /{id}/comentarios` y `/actividad` | `{ "mensaje": "..." }` |

Los estados válidos son `abierto`, `en_progreso`, `resuelto` y `cerrado`.

### `GET /search`

Los filtros van en la URL, son opcionales y se combinan: `estado`, `gestor_id` y `admin_id`.

```text
GET /tickets/search?estado=en_progreso&admin_id=3
```

### `GET /{id}`

```json
{
  "id": 1,
  "titulo": "Error al iniciar sesión",
  "descripcion": "El usuario no puede iniciar sesión en la app.",
  "estado": "abierto",
  "gestor_id": 1,
  "admin_id": 3,
  "created_at": "2026-12-23T12:48:38.000000Z",
  "updated_at": null,
  "actividades": [
    {
      "id": 1,
      "ticket_id": 1,
      "user_id": 1,
      "mensaje": "Se reporta el problema y se abre el ticket.",
      "created_at": "2026-12-23T12:48:38.000000Z",
      "updated_at": null,
      "usuario": { "id": 1, "name": "Juan Gestor" }
    }
  ],
  "gestor": { "id": 1, "name": "Juan Gestor", "email": "gestor1@example.com", "role": "gestor" },
  "admin": { "id": 3, "name": "Carlos Admin", "email": "admin1@example.com", "role": "admin" }
}
```

`gestor` y `admin` incluyen también `created_at` y `updated_at`. `admin` es `null` si el ticket no está asignado.

## Códigos de respuesta

| Código | Cuándo |
|---|---|
| `200` | Correcto |
| `201` | Usuario creado (crear un ticket devuelve `200`) |
| `204` | La lista está vacía; la respuesta no tiene cuerpo |
| `400` | Faltan datos o no son válidos |
| `401` | Falta el token, no es válido o ha caducado; o el login es incorrecto |
| `403` | El rol no lo permite o el ticket es de otro gestor |
| `404` | No existe el usuario o el ticket |
| `409` | El correo ya existe, o el usuario a borrar tiene tickets o comentarios |

Los errores tienen la forma `{ "error": "mensaje" }`.

### Particularidades

- Si el ticket ya tiene el estado o el administrador indicado, la respuesta es `200` con `{ "info": "..." }`, sin cambios.
- Algunos errores de la API de tickets contienen JSON, pero no envían la cabecera `Content-Type: application/json`.
- Las URL que no existen no devuelven un `404` en JSON, porque no hay un gestor de errores configurado.
