# Arquitectura

## Componentes

```mermaid
flowchart TD
    W["Página web<br/>HTML, CSS y JavaScript<br/>:5500"]
    U["API de usuarios<br/>PHP + Slim<br/>:8000"]
    T["API de tickets<br/>PHP + Slim<br/>:8001"]
    D[("MySQL<br/>soporte_tickets")]
    W -->|"login y cuentas"| U
    W -->|"tickets y comentarios"| T
    U --> D
    T --> D
```

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| `frontend/` | HTML, CSS y JavaScript sin framework | Mostrar las pantallas y llamar a las APIs con `fetch` |
| `backend/usuarios/` | PHP, Slim 4 y Eloquent 12 | Login, sesiones y cuentas |
| `backend/tickets/` | PHP, Slim 4 y Eloquent 12 | Tickets, asignación, estados e historial |
| `soporte_ticket.sql` | MySQL | Tablas y datos de prueba |

**Slim** decide qué código atiende cada URL. **Eloquent** permite trabajar con las tablas como objetos PHP, sin escribir SQL.

### ¿Son microservicios?

En parte. Los dos servicios se arrancan por separado y no se llaman entre sí, pero **comparten la base de datos**: la API de tickets lee directamente las tablas `users` y `auth_tokens`. Por eso un cambio en esas tablas afecta a ambos, y el código de autenticación está duplicado.

## Estructura de un servicio

Los dos servicios tienen la misma organización:

```text
backend/tickets/
├── public/index.php        Punto de entrada: arranca Slim, CORS y rutas
├── app/config/
│   ├── database.php        Conexión a MySQL
│   └── routes.php          URL → permisos → método que la atiende
├── app/middleware/         Comprobaciones previas: sesión y rol
├── app/repositories/       Reciben la petición HTTP y crean la respuesta
├── app/controllers/        Lógica de la aplicación
└── app/models/             Tablas representadas como clases
```

> **Atención a los nombres.** Están intercambiados respecto a lo habitual. Aquí los `repositories` hacen de controladores HTTP y los `controllers`, de capa de lógica. Además, en el servicio de tickets buena parte de la lógica (asignar, cambiar estado, comentar y buscar) está en `TicketsRepository.php`.

## Recorrido de una petición

Ejemplo: un gestor crea un ticket.

```mermaid
sequenceDiagram
    participant N as gestor.js
    participant A as AuthMiddleware
    participant R as RoleMiddleware
    participant P as TicketsRepository
    participant C as TicketsController
    participant B as MySQL
    N->>A: POST /tickets/create + token
    A->>B: ¿Existe el token y sigue vigente?
    A->>R: Petición con el usuario añadido
    R->>P: Su rol es "gestor"
    P->>C: crearTicket(datos, usuario)
    C->>B: Guarda el ticket y la actividad "Ticket creado"
    P-->>N: Ticket en JSON
```

Si el token no es válido, `AuthMiddleware` responde `401`. Si el rol no está permitido, `RoleMiddleware` responde `403`. En ambos casos la petición no llega a la lógica.

En `routes.php`, `RoleMiddleware` aparece antes que `AuthMiddleware` porque Slim ejecuta primero **el último que se añade**.

## Base de datos

```mermaid
erDiagram
    users ||--o{ auth_tokens : "inicia sesión"
    users ||--o{ tickets : "crea (gestor_id)"
    users |o--o{ tickets : "atiende (admin_id)"
    tickets ||--o{ ticket_actividad : "tiene"
    users ||--o{ ticket_actividad : "escribe"
    users {
        bigint id PK
        varchar name
        varchar email UK
        varchar password "cifrada (bcrypt)"
        enum role "gestor, admin"
    }
    auth_tokens {
        bigint id PK
        bigint user_id FK
        varchar token
        timestamp created_at "de aquí sale la caducidad"
    }
    tickets {
        bigint id PK
        varchar titulo
        text descripcion
        enum estado
        bigint gestor_id FK
        bigint admin_id FK "vacío si no está asignado"
    }
    ticket_actividad {
        bigint id PK
        bigint ticket_id FK
        bigint user_id FK
        text mensaje
    }
```

Todas las tablas tienen también `created_at` y `updated_at`.

- Al borrar un usuario se borran sus tokens, pero MySQL **impide** borrarlo si tiene tickets o actividades. La API lo traduce a un error `409`.
- Al borrar un ticket se borra su historial. La API no ofrece esa operación.
- `ticket_actividad` mezcla comentarios y eventos automáticos; no hay un campo que los distinga.

## Sesiones

1. `POST /usuarios/login` comprueba la contraseña, genera un token aleatorio de 64 caracteres y lo guarda en `auth_tokens`.
2. El navegador guarda en `localStorage` el token, el nombre, el rol y el id.
3. Cada petición envía la cabecera `Authorization: Bearer <token>`.
4. `AuthMiddleware` busca el token. Si tiene más de 8 horas, lo borra y responde `401`.
5. `POST /usuarios/logout` borra el token, que deja de servir en las dos APIs.

La duración está en la constante `DURACION_SESION` de `AuthMiddleware.php`, **en los dos servicios**. Si la cambias, hazlo en ambos.

## Frontend

Cada página carga su propio archivo de `frontend/js/`. Las páginas con sesión cargan antes `util.js`, con dos funciones compartidas:

| Función | Uso |
|---|---|
| `fetchConSesion()` | Igual que `fetch`, pero vuelve al login si la API responde `401` |
| `escaparHtml()` | Convierte un texto en seguro antes de insertarlo con `innerHTML` |

Cada página comprueba el rol guardado en `localStorage` para decidir si se muestra. Eso es solo comodidad: el usuario puede modificarlo, y **los permisos reales se comprueban siempre en las APIs**.

La búsqueda y el filtro del panel de administración trabajan sobre los tickets ya descargados. No usan el endpoint `/tickets/search`.

## Medidas de seguridad

| Riesgo | Medida | Dónde |
|---|---|---|
| Contraseñas robadas de la base de datos | Cifrado con `password_hash` | `UsuariosController.php` |
| Contraseñas en las respuestas | Propiedad `$hidden` de los modelos | `Usuario.php`, `User.php` |
| Cuentas creadas por desconocidos | Registro reservado a administradores | `routes.php` de usuarios |
| Acceso a tickets ajenos | Comprobación de `gestor_id` | `TicketsRepository.php` |
| Código malicioso en textos (XSS) | `escaparHtml()` o `textContent` | `frontend/js/` |
| Averiguar qué correos existen | Mismo mensaje para cualquier login fallido | `UsuariosController.php` |

Lo que falta para publicarla en internet está en [Desarrollo](desarrollo.md#antes-de-publicarla-en-internet).
