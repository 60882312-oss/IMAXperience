
// ==========================================
// IMAXPERIENCE
// SELECCIÓN DE PELÍCULAS
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const cartelera = document.querySelector("#cartelera");

    if (!cartelera) {
        console.error("No se encontró la sección de cartelera.");
        return;
    }

    // Seleccionar únicamente las películas de cartelera.
    const peliculas = cartelera.querySelectorAll(
        '.pelicula[data-compra="true"]'
    );

    // Activar las tarjetas.
    peliculas.forEach(pelicula => {

        pelicula.style.cursor = "pointer";
        pelicula.setAttribute("tabindex", "0");
        pelicula.setAttribute("role", "button");

        // Obtener información de la película.
        function seleccionarPelicula() {

            const tituloElemento = pelicula.querySelector(".titulo");
            const imagen = pelicula.querySelector(".poster img");
            const duracion = pelicula.querySelector(".duracion");
            const clasificacion = pelicula.querySelector(".clasificacion");
            const formato = pelicula.querySelector(".formato");

            if (!tituloElemento || !imagen) {
                return;
            }

            // Obtener el título sin incluir la clasificación.
            const tituloLimpio = tituloElemento.cloneNode(true);

            const clasificacionClon = tituloLimpio.querySelector(
                ".clasificacion"
            );

            if (clasificacionClon) {
                clasificacionClon.remove();
            }

            const datosPelicula = {
                titulo: tituloLimpio.textContent.trim(),
                imagen: imagen.src,
                duracion: duracion
                    ? duracion.textContent.trim()
                    : "",
                clasificacion: clasificacion
                    ? clasificacion.textContent.trim()
                    : "",
                formato: formato
                    ? formato.textContent.trim()
                    : ""
            };

            // Guardar la película seleccionada.
            sessionStorage.setItem(
                "peliculaSeleccionada",
                JSON.stringify(datosPelicula)
            );

            // Ir a la página de compra.
            window.location.href = "/pages/compra-entradas.html";
        }

        // Evento de clic.
        pelicula.addEventListener("click", seleccionarPelicula);

        // Permitir selección mediante teclado.
        pelicula.addEventListener("keydown", evento => {

            if (
                evento.key === "Enter" ||
                evento.key === " "
            ) {
                evento.preventDefault();
                seleccionarPelicula();
            }

        });

    });

    console.log(
        "IMAXperience: selección de películas activada."
    );

});
