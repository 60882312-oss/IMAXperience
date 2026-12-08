// ==========================================
// IMAXPERIENCE - COMPRA DE ENTRADAS
// Sistema de selección de funciones
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // 1. ELEMENTOS DEL DOM
    // ======================================

    const listaSedes = document.getElementById("lista-sedes");
    const listaHorarios = document.getElementById("lista-horarios");

    const mensajeHorario = document.getElementById("mensaje-horario");
    const mensajeError = document.getElementById("mensaje-error");

    const resumenSede = document.getElementById("resumen-sede");
    const resumenFecha = document.getElementById("resumen-fecha");
    const resumenHorario = document.getElementById("resumen-horario");

    const tituloResumen = document.getElementById("titulo-resumen");
    const imagenPelicula = document.getElementById("imagen-pelicula");

    const duracionPelicula = document.getElementById("duracion-pelicula");
    const clasificacionPelicula = document.getElementById("clasificacion-pelicula");
    const formatoPelicula = document.getElementById("formato-pelicula");

    const resumenPeliculaTitulo =
        document.getElementById("resumen-pelicula-titulo");

    const fechaFuncion = document.getElementById("fecha-funcion");
    const btnConfirmar = document.getElementById("btn-confirmar-compra");


    // ======================================
    // 2. HORARIOS DISPONIBLES POR SEDE
    // ======================================

    const funcionesPorSede = {

        "Mallplaza Comas": [
            "10:30 AM",
            "1:15 PM",
            "4:00 PM",
            "7:30 PM",
            "9:45 PM"
        ],

        "Plaza Norte": [
            "10:00 AM",
            "12:45 PM",
            "3:30 PM",
            "6:45 PM",
            "9:15 PM"
        ],

        "Jockey Plaza": [
            "11:00 AM",
            "2:00 PM",
            "5:15 PM",
            "8:00 PM"
        ],

        "San Miguel": [
            "11:30 AM",
            "2:30 PM",
            "5:45 PM",
            "8:30 PM"
        ]

    };


    // ======================================
    // 3. CONFIGURAR FECHA MÍNIMA
    // ======================================

    const hoy = new Date();

    const fechaLocal = new Date(
        hoy.getTime() - hoy.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    fechaFuncion.min = fechaLocal;


    // ======================================
    // 4. RECUPERAR PELÍCULA SELECCIONADA
    // ======================================

    let peliculaSeleccionada = null;

    const peliculaGuardada =
        sessionStorage.getItem("peliculaSeleccionada");

    if (peliculaGuardada) {

        try {

            peliculaSeleccionada = JSON.parse(peliculaGuardada);

            tituloResumen.textContent =
                peliculaSeleccionada.titulo || "Película seleccionada";

            resumenPeliculaTitulo.textContent =
                peliculaSeleccionada.titulo || "Película seleccionada";

            duracionPelicula.textContent =
                peliculaSeleccionada.duracion || "No especificada";

            clasificacionPelicula.textContent =
                peliculaSeleccionada.clasificacion || "No especificada";

            formatoPelicula.textContent =
                peliculaSeleccionada.formato || "No especificado";

            if (peliculaSeleccionada.imagen) {

                imagenPelicula.src = peliculaSeleccionada.imagen;

                imagenPelicula.alt =
                    peliculaSeleccionada.titulo || "Póster de película";

                imagenPelicula.style.display = "block";

            } else {

                imagenPelicula.style.display = "none";

            }

        } catch (error) {

            console.error("Error al recuperar la película:", error);

            tituloResumen.textContent = "No se pudo cargar la película";

            resumenPeliculaTitulo.textContent = "No seleccionada";

            imagenPelicula.style.display = "none";

        }

    } else {

        tituloResumen.textContent = "No has seleccionado una película";

        resumenPeliculaTitulo.textContent = "No seleccionada";

        imagenPelicula.style.display = "none";

    }


    // ======================================
    // 5. MOSTRAR HORARIOS SEGÚN LA SEDE
    // ======================================

    function mostrarHorarios(sedeSeleccionada) {

        listaHorarios.innerHTML = "";

        resumenHorario.textContent = "No seleccionado";

        const horarios = funcionesPorSede[sedeSeleccionada];

        if (!horarios) {

            mensajeHorario.textContent =
                "No hay horarios disponibles.";

            return;

        }

        mensajeHorario.textContent =
            "Selecciona uno de los horarios disponibles:";

        horarios.forEach((hora, indice) => {

            const label = document.createElement("label");

            label.classList.add("horario-card");

            const radio = document.createElement("input");

            radio.type = "radio";
            radio.name = "horario";
            radio.value = hora;
            radio.id = `horario-${indice}`;

            const texto = document.createElement("span");

            texto.textContent = hora;

            label.appendChild(radio);
            label.appendChild(texto);

            listaHorarios.appendChild(label);

            radio.addEventListener("change", () => {

                resumenHorario.textContent = hora;

                mensajeError.textContent = "";

            });

        });

    }


    // ======================================
    // 6. SELECCIONAR SEDE
    // ======================================

    listaSedes.addEventListener("change", (event) => {

        if (event.target.name === "sede") {

            const sedeSeleccionada = event.target.value;

            resumenSede.textContent = sedeSeleccionada;

            mostrarHorarios(sedeSeleccionada);

            mensajeError.textContent = "";

        }

    });


    // ======================================
    // 7. SELECCIONAR FECHA
    // ======================================

    fechaFuncion.addEventListener("change", () => {

        if (fechaFuncion.value) {

            const fecha = new Date(
                fechaFuncion.value + "T12:00:00"
            );

            resumenFecha.textContent =
                fecha.toLocaleDateString("es-PE", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                });

        } else {

            resumenFecha.textContent = "No seleccionada";

        }

        mensajeError.textContent = "";

    });


    // ======================================
    // 8. CONFIRMAR SELECCIÓN Y VALIDAR
    // ======================================

    btnConfirmar.addEventListener("click", () => {

        const sedeElegida = document.querySelector(
            'input[name="sede"]:checked'
        );

        const horarioElegido = document.querySelector(
            'input[name="horario"]:checked'
        );

        const fechaElegida = fechaFuncion.value;


        // VALIDAR PELÍCULA

        if (!peliculaSeleccionada) {

            mensajeError.style.color = "#ff4444";

            mensajeError.textContent =
                "Primero debes seleccionar una película desde la cartelera.";

            return;

        }


        // VALIDAR SEDE

        if (!sedeElegida) {

            mensajeError.style.color = "#ff4444";

            mensajeError.textContent =
                "Por favor, selecciona una sede.";

            return;

        }


        // VALIDAR FECHA

        if (!fechaElegida) {

            mensajeError.style.color = "#ff4444";

            mensajeError.textContent =
                "Por favor, selecciona el día de la función.";

            return;

        }


        // VALIDAR FECHA PASADA

        if (fechaElegida < fechaLocal) {

            mensajeError.style.color = "#ff4444";

            mensajeError.textContent =
                "No puedes seleccionar una fecha pasada.";

            return;

        }


        // VALIDAR HORARIO

        if (!horarioElegido) {

            mensajeError.style.color = "#ff4444";

            mensajeError.textContent =
                "Por favor, selecciona un horario.";

            return;

        }


        // ======================================
        // 9. GUARDAR INFORMACIÓN DE LA COMPRA
        // ======================================

        const compraSeleccionada = {

            pelicula: peliculaSeleccionada.titulo,

            sede: sedeElegida.value,

            fecha: fechaElegida,

            horario: horarioElegido.value,

            imagen: peliculaSeleccionada.imagen || "",

            duracion: peliculaSeleccionada.duracion || "",

            clasificacion: peliculaSeleccionada.clasificacion || "",

            formato: peliculaSeleccionada.formato || ""

        };


        // GUARDAR EN SESSION STORAGE

        try {

            sessionStorage.setItem(
                "compraSeleccionada",
                JSON.stringify(compraSeleccionada)
            );

        } catch (error) {

            console.error("Error al guardar la compra:", error);

            mensajeError.style.color = "#ff4444";

            mensajeError.textContent =
                "No se pudo guardar la selección. Inténtalo nuevamente.";

            return;

        }


        // ======================================
        // 10. MOSTRAR CONFIRMACIÓN
        // ======================================

        mensajeError.style.color = "#00cc66";

        mensajeError.textContent =
            "¡Selección realizada correctamente! Redirigiendo...";

        console.log(
            "Compra guardada:",
            compraSeleccionada
        );


        // ======================================
        // 11. REDIRIGIR A SELECCIÓN DE BUTACAS
        // ======================================

        btnConfirmar.disabled = true;

        btnConfirmar.textContent =
            "Cargando selección de butacas...";

        window.location.href = "seleccion-butacas.html";

    });

});