// Funciones compartidas por las páginas con sesión iniciada

// Convierte un texto en seguro para insertarlo con innerHTML
function escaparHtml(texto) {
    const mapa = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(texto ?? "").replace(/[&<>"']/g, c => mapa[c]);
}

// Igual que fetch, pero si la sesión ya no es válida vuelve al login
async function fetchConSesion(url, opciones) {
    const res = await fetch(url, opciones);

    if (res.status === 401) {
        localStorage.clear();
        window.location.href = "login.html";
        return new Promise(() => {}); // la página se está cerrando: no continuar
    }

    return res;
}
