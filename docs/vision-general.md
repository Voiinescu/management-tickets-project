# Visión general

Esta aplicación web sirve para registrar problemas o solicitudes de soporte y seguirlos hasta que se resuelven. Cada caso es un **ticket**: tiene un título, una descripción, un estado, una persona responsable y un historial de lo que ha ocurrido.

Es un proyecto universitario pensado para ejecutarse en local.

## Quién la usa

| Rol | Qué puede hacer |
|---|---|
| **Gestor** | Crear tickets, ver los suyos y comentarlos |
| **Administrador** | Ver todos los tickets, asignarlos, cambiar su estado, comentarlos y administrar las cuentas de usuario |

El gestor es quien **reporta** el problema; el administrador es quien lo **atiende**. No hay registro público: las cuentas las crea un administrador.

## La vida de un ticket

1. Un gestor crea el ticket. Empieza en estado `abierto` y sin responsable.
2. Un administrador lo asigna, a sí mismo o a otro administrador.
3. El administrador cambia el estado según avanza el trabajo.
4. Ambos se comunican con comentarios dentro del ticket.

| Estado | Significado |
|---|---|
| `abierto` | Registrado y pendiente de atender |
| `en_progreso` | Alguien está trabajando en él |
| `resuelto` | El problema está solucionado |
| `cerrado` | El caso ha terminado |

La aplicación no obliga a seguir ese orden: un administrador puede pasar de cualquier estado a cualquier otro.

Cuando un administrador cambia el estado, **pasa a ser el responsable del ticket**, aunque estuviera asignado a otro.

## El historial

Cada ticket guarda, en orden, los comentarios y los eventos automáticos: creación, asignación y cambios de estado. Cada entrada muestra su autor y su fecha. Los comentarios no se pueden editar ni borrar desde la aplicación.

## Pantallas

| Pantalla | Archivo | Rol |
|---|---|---|
| Portada | `index.html` | Todos |
| Inicio de sesión | `login.html` | Todos |
| Panel con sus tickets y formulario para crear | `dashboard_gestor.html` | Gestor |
| Detalle e historial del ticket | `ticket_detalle_gestor.html` | Gestor |
| Panel con todos los tickets, búsqueda y filtro | `dashboard_admin.html` | Administrador |
| Detalle, estado, asignación e historial | `ticket_detalle_admin.html` | Administrador |
| Gestión de usuarios | `usuarios_admin.html` | Administrador |

## Reglas que conviene conocer

- Un gestor no puede ver ni comentar tickets de otros gestores.
- Un ticket solo se puede asignar a un administrador.
- No se puede borrar un usuario que tenga tickets o comentarios, para no perder el historial.
- La sesión caduca 8 horas después de entrar y hay que volver a identificarse.

Para saber cómo está construida, sigue con [Arquitectura](arquitectura.md).
