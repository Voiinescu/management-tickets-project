const token = localStorage.getItem("token");
const role = localStorage.getItem("role");

if (!token || role !== "admin") {
    window.location.href = "login.html";
}

const API = "http://127.0.0.1:8001/tickets";

const params = new URLSearchParams(window.location.search);
const ticketId = params.get("id");

function volverDashboard() {
    window.location.href = "dashboard_admin.html";
}

// Admin asignado al ticket, para preseleccionarlo en la lista
let adminActualId = null;

// ------------------------ CARGAR INFO DEL TICKET ------------------------
async function cargarTicket() {
    const res = await fetchConSesion(`${API}/${ticketId}`, {
        headers: { "Authorization": "Bearer " + token }
    });

    const t = await res.json();

    document.getElementById("tId").textContent = t.id;
    document.getElementById("tTitulo").textContent = t.titulo;
    document.getElementById("tDescripcion").textContent = t.descripcion;
    document.getElementById("tEstado").textContent = t.estado;
    document.getElementById("tGestor").textContent = t.gestor ? t.gestor.name : "—";
    document.getElementById("tAdmin").textContent = t.admin ? t.admin.name : "Sin asignar";

    document.getElementById("nuevoEstado").value = t.estado;

    adminActualId = t.admin_id;
    document.getElementById("listaAdmins").value = adminActualId ?? "";
}

cargarTicket();

// ------------------------ CAMBIAR ESTADO ------------------------
document.getElementById("btnCambiarEstado").addEventListener("click", async () => {
    const estado = document.getElementById("nuevoEstado").value;
    const msg = document.getElementById("msgEstado");

    const res = await fetchConSesion(`${API}/${ticketId}/estado`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ estado })
    });

    if (!res.ok) {
        msg.textContent = "Error al cambiar estado";
        msg.style.color = "red";
        return;
    }

    msg.textContent = "Estado actualizado";
    msg.style.color = "green";

    cargarTicket();
    cargarActividades();
});

// ------------------------ LISTAR ADMINISTRADORES ------------------------
async function cargarAdmins() {
    const res = await fetchConSesion("http://127.0.0.1:8000/usuarios/all", {
        headers: { "Authorization": "Bearer " + token }
    });

    if (!res.ok) {
        const msg = document.getElementById("msgAdmin");
        msg.textContent = "Error al cargar administradores";
        msg.style.color = "red";
        return;
    }

    const usuarios = await res.json();
    const sel = document.getElementById("listaAdmins");

    usuarios
        .filter(u => u.role === "admin")
        .forEach(u => sel.add(new Option(u.name, u.id)));

    sel.value = adminActualId ?? "";
}

cargarAdmins();

// ------------------------ ASIGNAR ADMINISTRADOR ------------------------
document.getElementById("btnAsignarAdmin").addEventListener("click", async () => {
    const adminId = document.getElementById("listaAdmins").value;
    const msg = document.getElementById("msgAdmin");

    if (!adminId) {
        msg.textContent = "Selecciona un administrador";
        msg.style.color = "red";
        return;
    }

    const res = await fetchConSesion(`${API}/${ticketId}/assign`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ admin_id: Number(adminId) })
    });

    if (!res.ok) {
        msg.textContent = "Error al asignar administrador";
        msg.style.color = "red";
        return;
    }

    msg.textContent = "Administrador asignado correctamente";
    msg.style.color = "green";

    cargarTicket();
    cargarActividades();
});

// ------------------------ HISTORIAL / ACTIVIDADES ------------------------
async function cargarActividades() {
    const res = await fetchConSesion(`${API}/${ticketId}/actividades`, {
        headers: { "Authorization": "Bearer " + token }
    });

    const actividades = await res.json();

    const ul = document.getElementById("listaActividades");
    ul.innerHTML = "";

    actividades.forEach(a => {
        // textContent evita que el mensaje se interprete como HTML
        const li = document.createElement("li");
        const autor = document.createElement("b");
        const fecha = document.createElement("small");

        autor.textContent = a.usuario ? a.usuario.name : `Usuario ${a.user_id}`;
        fecha.textContent = a.created_at;

        li.append(autor, ` - ${a.mensaje}`, document.createElement("br"), fecha);
        ul.appendChild(li);
    });
}

cargarActividades();

// ------------------------ AGREGAR COMENTARIO ------------------------
document.getElementById("btnComentar").addEventListener("click", async () => {
    const mensaje = document.getElementById("comentario").value.trim();
    const msg = document.getElementById("msgComentario");

    if (mensaje === "") {
        msg.textContent = "Escribe algo antes de enviar";
        msg.style.color = "red";
        return;
    }

    const res = await fetchConSesion(`${API}/${ticketId}/comentarios`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ mensaje })
    });

    if (!res.ok) {
        msg.textContent = "Error al enviar comentario";
        msg.style.color = "red";
        return;
    }

    msg.textContent = "Comentario agregado";
    msg.style.color = "green";

    document.getElementById("comentario").value = "";
    cargarActividades();
});
