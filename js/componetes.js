
// =====================================
// FUNCION PARA CARGAR COMPONENTES HTML
// =====================================

async function cargarComponente(id, archivo) {

    try {

        const respuesta = await fetch(archivo);

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar: " + archivo);
        }

        const contenido = await respuesta.text();

        document.getElementById(id).innerHTML = contenido;

        // Si se carga el navbar, activar el menu de sedes
        if (id === "navbar") {
            configurarSedes();
        }

    } catch (error) {

        console.error("Error al cargar componente:", error);

    }

}


// =====================================
// CONFIGURAR MENU DE SEDES
// =====================================

function configurarSedes() {

    const nombreSede = document.getElementById("nombre-sede");
    const enlacesSedes = document.querySelectorAll("[data-sede]");
    const menuSedes = document.querySelector(".sedes-dropdown");

    // Recuperar sede guardada
    const sedeGuardada = localStorage.getItem("sedeSeleccionada");

    // Funcion para mostrar la sede seleccionada
    function actualizarSede(sede) {

        nombreSede.textContent = "SEDE " + sede.toUpperCase();

        enlacesSedes.forEach(enlace => {

            const seleccionada = enlace.dataset.sede === sede;

            enlace.classList.toggle("sede-activa", seleccionada);

            if (seleccionada) {
                enlace.setAttribute("aria-current", "true");
            } else {
                enlace.removeAttribute("aria-current");
            }

        });

    }

    // Mostrar la sede guardada al cargar la pagina
    if (sedeGuardada) {

        actualizarSede(sedeGuardada);

    }

    // Detectar cuando el usuario selecciona una sede
    enlacesSedes.forEach(enlace => {

        enlace.addEventListener("click", function () {

            const sedeElegida = this.dataset.sede;

            // Guardar seleccion en el navegador
            localStorage.setItem("sedeSeleccionada", sedeElegida);

            // Actualizar nombre y resaltado
            actualizarSede(sedeElegida);

            // Cerrar menu desplegable
            menuSedes.open = false;

        });

    });

    // Cerrar menu al hacer clic fuera
    document.addEventListener("click", function (evento) {

        if (!menuSedes.contains(evento.target)) {
            menuSedes.open = false;
        }

    });

}


// =====================================
// CARGAR NAVBAR Y FOOTER
// =====================================

cargarComponente("navbar", "./components/navbar.html");

cargarComponente("footer", "./components/footer.html");
