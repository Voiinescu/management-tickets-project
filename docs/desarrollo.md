# Desarrollo

Para instalar y arrancar el proyecto, sigue la [puesta en marcha del README](../README.md#puesta-en-marcha).

## MySQL sin instalarlo como servicio

Si tienes los programas de MySQL pero ningún servidor configurado, puedes crear uno solo para este proyecto. Se hace una única vez, desde PowerShell:

```powershell
New-Item -ItemType Directory "$HOME/mysql-tickets"
```

Crea dentro el archivo `my.ini`, cambiando `TU_USUARIO`:

```ini
[mysqld]
datadir=C:/Users/TU_USUARIO/mysql-tickets/data
bind-address=127.0.0.1
port=3306
mysqlx=0
```

Prepara la carpeta de datos:

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe" --defaults-file="$HOME/mysql-tickets/my.ini" --initialize-insecure --console
```

Esto crea el usuario `root` **sin contraseña**, que es lo que espera el proyecto. `bind-address=127.0.0.1` impide que se conecten otros equipos. Úsalo solo para desarrollo.

## Por dónde empezar a leer el código

1. `backend/tickets/app/config/routes.php`: todas las operaciones y sus permisos.
2. `backend/tickets/app/repositories/TicketsRepository.php`: qué hace cada una.
3. `frontend/js/gestor.js`: cómo las usa una página.

Después, el servicio de usuarios se entiende igual. El porqué de cada carpeta está en [Arquitectura](arquitectura.md).

## Cómo añadir un endpoint

1. Añade la ruta en `app/config/routes.php`. Las rutas fijas, como `/search`, van **antes** que las que tienen `{id}`.
2. Protégela: `RoleMiddleware` si depende del rol y, debajo, `AuthMiddleware`.
3. Escribe el método en `app/repositories/`: valida los datos y prepara la respuesta.
4. Si es para gestores, comprueba que el ticket sea suyo, como hace `agregarComentario`.
5. Llámalo desde la web con `fetchConSesion()`.
6. Añade un ejemplo en `endpoints.http` y la ruta en [API](api.md).

## Reglas para no romper nada

- **Textos en pantalla:** usa `textContent`, o `escaparHtml()` si insertas con `innerHTML`.
- **Permisos:** compruébalos en la API. Ocultar un botón no protege nada.
- **Código duplicado:** `AuthMiddleware`, `RoleMiddleware` y `AuthToken` existen en los dos servicios. Cambia ambos.
- **Nombres de campos:** la API usa `name` para los usuarios, no `nombre`.
- **Dependencias:** tras un `composer update`, guarda también `composer.lock` en Git. `composer audit` avisa de vulnerabilidades conocidas.

## Probar los cambios

El proyecto no tiene pruebas automáticas. Con todo arrancado:

1. Abre `endpoints.http` con un cliente como la extensión REST Client de VS Code.
2. Haz login y pega el token en las variables del principio.
3. Prueba la ruta con un gestor, con un administrador y sin token.
4. Recorre la pantalla afectada con la consola del navegador abierta (`F12`).

Para volver a los datos iniciales, borra la base de datos e impórtala de nuevo. **Se pierde todo lo que contenga:**

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -h 127.0.0.1 -u root -e "DROP DATABASE soporte_tickets"
```

## Problemas frecuentes

| Síntoma | Causa probable |
|---|---|
| `could not find driver` | Falta activar `pdo_mysql` en `php.ini` |
| `Connection refused` o error 2002 | MySQL no está en marcha |
| `Access denied for user 'root'` | Tu MySQL tiene contraseña; ponla en `app/config/database.php` de los dos servicios |
| `Failed to open stream: vendor/autoload.php` | Falta ejecutar `composer install` en ese servicio |
| `Can't create database 'soporte_tickets'` | La base de datos ya existe; no hace falta importarla |
| `Address already in use` | Otro programa usa ese puerto |
| `Failed to fetch` en el login | La API de usuarios no está arrancada |
| La web vuelve al login | La sesión ha caducado o se ha cerrado |

Las direcciones de las APIs están escritas en cada archivo de `frontend/js/`. Si cambias un puerto, cámbialo ahí también.

## Limitaciones conocidas

- En el panel de administración, la búsqueda y el filtro por estado no se combinan: se aplica el último que se use.
- La longitud mínima de la contraseña (6 caracteres) solo se comprueba en la web, no en la API.
- Las listas no tienen paginación.
- Las fechas se muestran sin formato. La aplicación las guarda en UTC, pero los datos de prueba usan la hora del servidor MySQL.
- Los tokens caducados se borran cuando alguien intenta usarlos; los demás permanecen en la tabla.
- `TicketsController::asignarTicket()` no se usa: la asignación está en `TicketsRepository`.

## Antes de publicarla en internet

- Usar HTTPS y un servidor web real; `php -S` es solo para desarrollo.
- Crear un usuario de MySQL con contraseña y permisos limitados, y sacar las credenciales del código.
- Eliminar los usuarios de prueba.
- Limitar los intentos de inicio de sesión.
- Aceptar peticiones solo desde el dominio de la web; ahora CORS admite cualquier origen.
- Comprobar la contraseña mínima también en la API.
- Configurar un gestor de errores que no muestre detalles internos.
