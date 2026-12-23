const token = localStorage.getItem("token");
const role = localStorage.getItem("role");
const userId = localStorage.getItem("id");

if (!token || role !== "gestor") {
    window.location.href = "login.html";
}

const API = "http://127.0.0.1:8001/tickets";

const params = new URLSearchParams(window.location.search);
const ticketId = params.get("id");

document.getElementById("ticketId").textContent = ticketId;

// ------------------------ Cargar información del ticket ------------------------
async function cargarTicket() {
    const res = await fetchConSesion(`${API}/${ticketId}`, {
        headers: { "Authorization": "Bearer " + token }
    });

    if (!res.ok) {
        alert("Error al cargar ticket");
        return;
    }

    const t = await res.json();

    document.getElementById("titulo").textContent = t.titulo;
    document.getElementById("descripcion").textContent = t.descripcion;
    document.getElementById("estado").textContent = t.estado;
    document.getElementById("adminAsignado").textContent =
        t.admin ? t.admin.name : "Sin asignar";

    mostrarActividades(t.actividades);
}

// ------------------------ Mostrar historial ------------------------
function mostrarActividades(actividades) {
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

cargarTicket();


// ------------------------ Enviar comentario ------------------------
document.getElementById("comentarioForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const mensaje = document.getElementById("mensaje").value.trim();
    const msg = document.getElementById("comentarioMsg");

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

    document.getElementById("comentarioForm").reset();

    cargarTicket(); // refresca también el historial
});
