// =====================================================
// IMAXPERIENCE - SELECCION DE BUTACAS
// Sistema interactivo de seleccion de asientos
// =====================================================

document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTOS HTML
    const mapaSala = document.getElementById("mapa-sala");

    const listaSeleccionadas =
        document.getElementById("lista-seleccionadas");

    const cantidadButacas =
        document.getElementById("cantidad-butacas");

    const totalCompra =
        document.getElementById("total-compra");

    const btnContinuar =
        document.getElementById("btn-continuar");

    const btnLimpiar =
        document.getElementById("btn-limpiar");

    const mensaje =
        document.getElementById("mensaje-butacas");


    if (!mapaSala) return;


    // CONFIGURACION DE LA SALA
    const PRECIO_GENERAL = 40;

    const FILAS = [
        "A", "B", "C", "D",
        "E", "F", "G", "H"
    ];

    const ASIENTOS_POR_FILA = 14;


    // DISTRIBUCION DE LOS BLOQUES DE BUTACAS
    const columnasVisuales = [
        1, 2, 3, 4,
        6, 7, 8, 9, 10, 11,
        13, 14, 15, 16
    ];


    // BUTACAS OCUPADAS (DEMO)
    const ocupadas = new Set([
        "A3", "A4",
        "B7", "B8",
        "C2", "C11",
        "D5", "D6",
        "E9", "E10",
        "F3", "F12",
        "G6", "G7",
        "H2"
    ]);


    // BUTACAS NO DISPONIBLES (DEMO)
    const noDisponibles = new Set([
        "A13",
        "D1",
        "H14"
    ]);


    // BUTACAS SELECCIONADAS POR EL USUARIO
    const seleccionadas = new Set();


    // =================================================
    // RECUPERAR INFORMACION DE LA COMPRA
    // =================================================

    let compra = {};

    try {

        compra = JSON.parse(
            sessionStorage.getItem("compraSeleccionada")
        ) || {};

    } catch (error) {

        console.error(
            "Error al recuperar la compra:",
            error
        );

    }


    // RECUPERAR PELICULA
    let pelicula = null;

    try {

        pelicula = JSON.parse(
            sessionStorage.getItem("peliculaSeleccionada")
        );

    } catch (error) {

        console.error(
            "Error al recuperar la pelicula:",
            error
        );

    }


    // MOSTRAR NOMBRE DE PELICULA
    document.getElementById("nombre-pelicula").textContent =
        compra.pelicula ||
        pelicula?.titulo ||
        "Película seleccionada";


    // MOSTRAR SEDE
    document.getElementById("dato-sede").textContent =
        compra.sede || "Sede pendiente";


    // MOSTRAR HORARIO
    document.getElementById("dato-horario").textContent =
        compra.horario || "Horario pendiente";


    // MOSTRAR FECHA
    const fechaTexto = compra.fecha
        ? new Date(
            compra.fecha + "T12:00:00"
        ).toLocaleDateString("es-PE", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        })
        : "Fecha pendiente";


    document.getElementById("dato-fecha").textContent =
        fechaTexto;


    // MOSTRAR POSTER
    const poster =
        document.getElementById("poster-pelicula");

    const posterPlaceholder =
        document.getElementById("poster-placeholder");


    if (pelicula?.imagen) {

        poster.src = pelicula.imagen;

        poster.alt =
            `Póster de ${pelicula.titulo || "la película"}`;

        poster.addEventListener("load", () => {

            posterPlaceholder.hidden = true;

        });

        poster.addEventListener("error", () => {

            poster.style.display = "none";

        });

    } else {

        poster.style.display = "none";

    }


    // =================================================
    // GENERAR MAPA DE BUTACAS
    // =================================================

    function crearMapa() {

        FILAS.forEach((fila) => {

            // TITULO DE FILA
            const etiquetaFila =
                document.createElement("div");

            etiquetaFila.className = "fila-letra";

            etiquetaFila.textContent =
                `FILA ${fila}`;

            mapaSala.appendChild(etiquetaFila);


            // GENERAR BUTACAS
            for (
                let numero = 1;
                numero <= ASIENTOS_POR_FILA;
                numero++
            ) {

                const codigo =
                    `${fila}${numero}`;

                const boton =
                    document.createElement("button");

                boton.type = "button";

                boton.className = "butaca";

                boton.textContent = codigo;

                boton.dataset.butaca = codigo;

                // UBICACION EN LA SALA
                boton.style.gridColumn =
                    columnasVisuales[numero - 1];

                boton.setAttribute(
                    "aria-label",
                    `Butaca ${codigo}, disponible`
                );

                boton.setAttribute(
                    "aria-pressed",
                    "false"
                );


                // BUTACA OCUPADA
                if (ocupadas.has(codigo)) {

                    boton.classList.add("ocupada");

                    boton.disabled = true;

                    boton.setAttribute(
                        "aria-label",
                        `Butaca ${codigo}, ocupada`
                    );

                    boton.title = "Butaca ocupada";

                }


                // BUTACA NO DISPONIBLE
                else if (noDisponibles.has(codigo)) {

                    boton.classList.add("no-disponible");

                    boton.disabled = true;

                    boton.setAttribute(
                        "aria-label",
                        `Butaca ${codigo}, no disponible`
                    );

                    boton.title = "No disponible";

                }


                // BUTACA DISPONIBLE
                else {

                    boton.addEventListener(
                        "click",
                        () => alternarButaca(codigo, boton)
                    );

                    boton.title =
                        `Seleccionar butaca ${codigo}`;

                }


                mapaSala.appendChild(boton);

            }

        });

    }


    // =================================================
    // SELECCIONAR Y DESELECCIONAR BUTACAS
    // =================================================

    function alternarButaca(codigo, boton) {

        mensaje.textContent = "";


        // SI YA ESTA SELECCIONADA, SE QUITA
        if (seleccionadas.has(codigo)) {

            seleccionadas.delete(codigo);

            boton.classList.remove("seleccionada");

            boton.setAttribute(
                "aria-pressed",
                "false"
            );

            boton.setAttribute(
                "aria-label",
                `Butaca ${codigo}, disponible`
            );

        }


        // SI NO ESTA SELECCIONADA, SE AGREGA
        else {

            seleccionadas.add(codigo);

            boton.classList.add("seleccionada");

            boton.setAttribute(
                "aria-pressed",
                "true"
            );

            boton.setAttribute(
                "aria-label",
                `Butaca ${codigo}, seleccionada`
            );

        }


        actualizarResumen();

    }


    // =================================================
    // ACTUALIZAR RESUMEN DE COMPRA
    // =================================================

    function actualizarResumen() {

        // ORDENAR BUTACAS
        const listaOrdenada =
            [...seleccionadas].sort((a, b) => {

                const filaA = a.charAt(0);

                const filaB = b.charAt(0);

                if (filaA !== filaB) {

                    return filaA.localeCompare(filaB);

                }

                return Number(a.slice(1)) -
                    Number(b.slice(1));

            });


        // LIMPIAR LISTA
        listaSeleccionadas.innerHTML = "";


        // SI NO HAY BUTACAS
        if (listaOrdenada.length === 0) {

            const vacio =
                document.createElement("span");

            vacio.className = "sin-seleccion";

            vacio.textContent =
                "Aún no has elegido butacas.";

            listaSeleccionadas.appendChild(vacio);

        }


        // MOSTRAR BUTACAS ELEGIDAS
        else {

            listaOrdenada.forEach((codigo) => {

                const chip =
                    document.createElement("span");

                chip.className = "chip-butaca";

                chip.textContent = codigo;

                listaSeleccionadas.appendChild(chip);

            });

        }


        // CALCULAR PRECIOS
        const cantidad = listaOrdenada.length;

        const total =
            cantidad * PRECIO_GENERAL;


        // ACTUALIZAR HTML
        cantidadButacas.textContent = cantidad;

        totalCompra.textContent =
            `S/ ${total.toFixed(2)}`;


        // HABILITAR BOTONES
        btnContinuar.disabled =
            cantidad === 0;

        btnLimpiar.disabled =
            cantidad === 0;

    }


    // =================================================
    // LIMPIAR SELECCION
    // =================================================

    btnLimpiar.addEventListener("click", () => {

        // BORRAR SELECCION
        seleccionadas.clear();


        // QUITAR COLOR ROJO
        mapaSala
            .querySelectorAll(".butaca.seleccionada")
            .forEach((boton) => {

                boton.classList.remove("seleccionada");

                boton.setAttribute(
                    "aria-pressed",
                    "false"
                );

                boton.setAttribute(
                    "aria-label",
                    `Butaca ${boton.dataset.butaca}, disponible`
                );

            });


        mensaje.textContent = "";

        actualizarResumen();

    });


    // =================================================
    // CONTINUAR CON LA COMPRA
    // =================================================

    btnContinuar.addEventListener("click", () => {

        if (seleccionadas.size === 0) {

            mensaje.textContent =
                "Selecciona al menos una butaca para continuar.";

            return;

        }


        // ORDENAR BUTACAS
        const butacas = [...seleccionadas].sort((a, b) => {

            const filaA = a.charAt(0);

            const filaB = b.charAt(0);

            if (filaA !== filaB) {

                return filaA.localeCompare(filaB);

            }

            return Number(a.slice(1)) -
                Number(b.slice(1));

        });


        // DATOS DE LAS BUTACAS
        const datosButacas = {

            butacas: butacas,

            cantidad: butacas.length,

            precioUnitario: PRECIO_GENERAL,

            total:
                butacas.length * PRECIO_GENERAL,

            categoria: "General"

        };


        // GUARDAR BUTACAS
        sessionStorage.setItem(
            "butacasSeleccionadas",
            JSON.stringify(datosButacas)
        );


        // ACTUALIZAR COMPRA COMPLETA
        const compraActualizada = {

            ...compra,

            butacas: datosButacas.butacas,

            cantidadButacas: datosButacas.cantidad,

            precioUnitario: datosButacas.precioUnitario,

            total: datosButacas.total,

            categoriaButacas: datosButacas.categoria

        };


        // GUARDAR COMPRA
        sessionStorage.setItem(
            "compraSeleccionada",
            JSON.stringify(compraActualizada)
        );


        // MENSAJE DE CONFIRMACION
        mensaje.textContent =
            `¡Listo! Seleccionaste ${butacas.length} butaca(s).`;


        console.log(
            "Compra con butacas:",
            compraActualizada
        );


        // CONFIRMACION TEMPORAL
        alert(
            "¡Butacas seleccionadas correctamente!\n\n" +

            "Butacas: " +
            butacas.join(", ") +

            "\nCantidad: " +
            butacas.length +

            "\nTotal: S/ " +
            datosButacas.total.toFixed(2) +

            "\n\nLa selección quedó guardada."
        );

    });


    // =================================================
    // INICIALIZAR SISTEMA
    // =================================================

    crearMapa();

    actualizarResumen();

});