# proyectoGestionTickets
Este proyecto consiste en el desarrollo completo de un Sistema Web de Gestión de Tickets de Soporte, diseñado para administrar incidentes, solicitudes y el flujo de atención entre usuarios gestores y administradores. El objetivo principal es ofrecer una plataforma sencilla, segura y escalable que permita gestionar tickets desde su creación hasta su cierre, manteniendo un historial detallado de actividades.

La aplicación está construida sobre una arquitectura de microservicios dividida en dos módulos principales:

Microservicio de Usuarios: encargado del registro, autenticación, roles, sesiones y administración de cuentas.

Microservicio de Tickets: responsable de la creación, asignación, seguimiento, filtrado y resolución de tickets, además del historial de comentarios.

El frontend se implementa exclusivamente con HTML5, CSS y JavaScript puro, mientras que los microservicios del backend utilizan PHP, Slim Framework y Eloquent ORM para la gestión de datos en una base de datos relacional.

El sistema implementa autenticación basada en tokens, validación de sesiones y control de acceso por roles, asegurando que tanto gestores como administradores solo puedan acceder a las funcionalidades que les corresponden.

# Funcionalidades principales
# Gestión de usuarios

- ✅ Inicio de sesión con generación de token (caduca a las 8 horas).
- ✅ Registro de cuentas reservado a administradores.
- ✅ Roles: gestor y administrador.
- ✅ Administración de usuarios: listar, editar, cambiar rol y eliminar.

# Manejo de sesiones

- ✅ Token almacenado en localStorage.
- ✅ Validación de token en todos los endpoints protegidos.
- ✅ Cierre de sesión eliminando el token.

# Gestión de tickets

- ✅ Los gestores pueden crear tickets, ver los suyos y comentar.
- ✅ Los administradores pueden ver todos los tickets, actualizarlos, asignarlos y comentar.
- ✅ Historial de actividades y comentarios.
- ✅ Búsqueda y filtrado por estado, creador o asignación.

# Frontend

- ✅ Interfaz diferenciada para gestores y administradores.
- ✅ Manipulación dinámica del DOM.
- ✅ Consumo de APIs mediante fetch.
- ✅ Diseño con Flexbox y Grid.

# Tecnologías utilizadas
- ✅ Backend
- ✅ PHP 8.4.1+
- ✅ Slim Framework
- ✅ Eloquent ORM
- ✅ MySQL / MariaDB
- ✅ Microservicios independientes
- ✅ HTML5 semántico
- ✅ CSS externo
- ✅ JavaScript ES6+
- ✅ Uso de fetch, promesas y almacenamiento local

# Puesta en marcha

## Requisitos

- PHP 8.4.1 o superior, con las extensiones `pdo_mysql` y `mbstring` activadas en `php.ini`.
- [Composer](https://getcomposer.org/).
- MySQL 8 (probado con 8.4). La aplicación se conecta a `127.0.0.1` con el usuario `root` sin contraseña; se cambia en `app/config/database.php` de cada servicio.

## Instalación (solo la primera vez)

Los comandos son para PowerShell y se ejecutan desde la carpeta raíz del proyecto. Si MySQL está en otra carpeta, ajusta la ruta.

1. Instala las dependencias de los dos servicios:

```powershell
composer install -d backend/usuarios
composer install -d backend/tickets
```

2. Con MySQL en marcha, crea la base de datos `soporte_tickets` con sus datos de prueba:

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -h 127.0.0.1 -u root --default-character-set=utf8mb4 -e "source soporte_ticket.sql"
```

## Arranque

Cada comando se queda en ejecución, así que usa una terminal para cada uno. Para detenerlo, pulsa `Ctrl+C`.

1. MySQL, si no lo tienes ya como servicio de Windows. Este ejemplo usa una configuración propia en `mysql-tickets`, dentro de tu carpeta de usuario ([cómo crearla](docs/desarrollo.md#mysql-sin-instalarlo-como-servicio)):

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe" --defaults-file="$HOME/mysql-tickets/my.ini" --console
```

2. API de usuarios:

```powershell
php -S 127.0.0.1:8000 -t backend/usuarios/public
```

3. API de tickets:

```powershell
php -S 127.0.0.1:8001 -t backend/tickets/public
```

4. Página web:

```powershell
php -S 127.0.0.1:5500 -t frontend
```

Abre <http://127.0.0.1:5500> y entra con uno de los usuarios de prueba. La contraseña de todos es `password123`:

| Correo | Rol |
|---|---|
| `admin1@example.com` | Administrador |
| `gestor1@example.com` | Gestor |
| `gestor2@example.com` | Gestor |

Estos usuarios son solo para desarrollo local. Cámbialos o elimínalos antes de publicar la aplicación.

# Documentación

| Documento | Para qué sirve |
|---|---|
| [Visión general](docs/vision-general.md) | Entender qué hace la aplicación, sin conocimientos técnicos |
| [Arquitectura](docs/arquitectura.md) | Entender cómo está construida: capas, base de datos y seguridad |
| [API](docs/api.md) | Consultar los endpoints, permisos y respuestas |
| [Desarrollo](docs/desarrollo.md) | Modificar el proyecto, resolver problemas y conocer sus límites |
