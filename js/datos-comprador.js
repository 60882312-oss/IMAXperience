// ================================================
// IMAXPERIENCE - DATOS DEL COMPRADOR
// Conexión con backend, envío de reserva y QR
// ================================================

document.addEventListener("DOMContentLoaded", () => {

    const API_URL = "http://localhost:3000/api/reservas";

    const formulario = document.getElementById("formulario-comprador");
    const contenedorQR = document.getElementById("contenedor-qr");
    const mensajeFormulario = document.getElementById("mensaje-formulario");
    const botonFinalizar = document.getElementById("btn-finalizar");
    const codigoVisible = document.getElementById("codigo-visible");

    // ============================================
    // COMPROBAR ELEMENTOS HTML
    // ============================================

    if (
        !formulario ||
        !contenedorQR ||
        !mensajeFormulario ||
        !botonFinalizar ||
        !codigoVisible
    ) {
        console.error("No se encontraron todos los elementos del formulario.");
        return;
    }

    // ============================================
    // RECUPERAR DATOS DE LA COMPRA
    // ============================================

    let compra = {};

    try {
        compra = JSON.parse(
            sessionStorage.getItem("compraSeleccionada")
        ) || {};

    } catch (error) {
        console.error("Error al recuperar la compra:", error);
    }

    if (!Array.isArray(compra.butacas) || compra.butacas.length === 0) {

        mensajeFormulario.textContent =
            "No encontramos butacas seleccionadas. Regresa a la selección.";

        botonFinalizar.disabled = true;
        return;
    }

    const pelicula = compra.pelicula || "Película no especificada";
    const sede = compra.sede || "Sede no especificada";
    const horario = compra.horario || "Horario no especificado";
    const fecha = compra.fecha || "";

    const butacas = compra.butacas;
    const cantidad = Number(compra.cantidadButacas || butacas.length);
    const total = Number(compra.total || 0);

    // ============================================
    // MOSTRAR RESUMEN DE COMPRA
    // ============================================

    document.getElementById("resumen-pelicula").textContent = pelicula;
    document.getElementById("resumen-sede").textContent = sede;
    document.getElementById("resumen-horario").textContent = horario;
    document.getElementById("resumen-butacas").textContent = butacas.join(", ");

    document.getElementById("resumen-cantidad").textContent = cantidad;

    document.getElementById("resumen-total").textContent =
        `S/ ${total.toFixed(2)}`;

    document.getElementById("resumen-fecha").textContent = fecha
        ? new Date(`${fecha}T12:00:00`).toLocaleDateString("es-PE", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        })
        : "Fecha no especificada";

    // ============================================
    // MOSTRAR PÓSTER DE LA PELÍCULA
    // ============================================

    let peliculaGuardada = null;

    try {
        peliculaGuardada = JSON.parse(
            sessionStorage.getItem("peliculaSeleccionada")
        );

    } catch (error) {
        console.error("Error al recuperar la película:", error);
    }

    const posterContenedor =
        document.getElementById("resumen-poster-contenedor");

    const posterImagen = document.getElementById("resumen-poster");

    if (posterContenedor && posterImagen && peliculaGuardada?.imagen) {

        // Solo se muestra el póster cuando la imagen carga bien
        posterImagen.addEventListener("load", () => {
            posterContenedor.hidden = false;
        });

        posterImagen.addEventListener("error", () => {
            posterContenedor.hidden = true;
        });

        posterImagen.alt =
            `Póster de ${peliculaGuardada.titulo || pelicula}`;

        posterImagen.src = peliculaGuardada.imagen;
    }

    // ============================================
    // MOSTRAR CÓDIGO QR
    // ============================================

    function mostrarQR(codigo, datos) {

        if (typeof QRCode === "undefined") {

            contenedorQR.textContent =
                "La reserva se procesó, pero no se pudo mostrar el QR.";

            console.error("La librería QRCode no está cargada.");
            return;
        }

        contenedorQR.innerHTML = "";

        // CORREGIDO: el QR solo lleva el código de reserva (corto).
        // Antes llevaba todos los datos y la librería daba
        // "code length overflow".
        const contenidoQR = codigo;

        new QRCode(contenedorQR, {
            text: contenidoQR,
            width: 200,
            height: 200,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
    }

    // ============================================
    // MOSTRAR ENLACE DE ETHEREAL
    // ============================================

    function mostrarEnlaceCorreo(enlace) {

        if (!enlace) return;

        const contenedorEnlace = document.createElement("p");

        contenedorEnlace.style.marginTop = "12px";

        const link = document.createElement("a");

        link.href = enlace;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Ver correo de prueba en Ethereal";

        link.style.color = "#d71920";
        link.style.fontWeight = "bold";

        contenedorEnlace.appendChild(link);

        mensajeFormulario.appendChild(document.createElement("br"));
        mensajeFormulario.appendChild(contenedorEnlace);
    }

    // ============================================
    // ENVIAR RESERVA AL BACKEND
    // ============================================

    formulario.addEventListener("submit", async (evento) => {

        evento.preventDefault();

        mensajeFormulario.textContent = "";

        if (!formulario.reportValidity()) return;

        // Comprobar que exista una fecha

        if (!fecha) {

            mensajeFormulario.textContent =
                "No se encontró la fecha de la función. Regresa y selecciona una fecha.";

            mensajeFormulario.style.color = "red";
            return;
        }

        // ========================================
        // RECOPILAR DATOS DEL COMPRADOR
        // ========================================

        const datos = {

            nombre: document.getElementById("nombre").value.trim(),

            correo: document.getElementById("correo").value.trim(),

            telefono: document.getElementById("telefono").value.trim(),

            dni: document.getElementById("dni").value.trim(),

            pelicula,
            sede,
            fecha,
            horario,
            butacas,
            cantidad,
            total
        };

        // ========================================
        // VALIDACIONES
        // ========================================

        if (!/^[0-9]{9}$/.test(datos.telefono)) {

            mensajeFormulario.textContent =
                "El celular debe tener exactamente 9 dígitos.";

            mensajeFormulario.style.color = "red";
            return;
        }

        if (!/^[0-9]{8}$/.test(datos.dni)) {

            mensajeFormulario.textContent =
                "El DNI debe tener exactamente 8 dígitos.";

            mensajeFormulario.style.color = "red";
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) {

            mensajeFormulario.textContent =
                "Ingresa un correo electrónico válido.";

            mensajeFormulario.style.color = "red";
            return;
        }

        if (!Number.isFinite(total) || total < 0) {

            mensajeFormulario.textContent =
                "El total de la reserva no es válido.";

            mensajeFormulario.style.color = "red";
            return;
        }

        // ========================================
        // ESTADO DE ENVÍO
        // ========================================

        botonFinalizar.disabled = true;
        botonFinalizar.textContent = "Enviando reserva...";

        mensajeFormulario.style.color = "#ffffff";
        mensajeFormulario.textContent =
            "Estamos procesando tu reserva. Espera un momento...";

        try {

            // ====================================
            // CONECTAR CON EL BACKEND
            // ====================================

            console.log("Enviando reserva al servidor...");
            console.log("Datos de la reserva:", datos);

            const respuesta = await fetch(API_URL, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(datos)

            });

            // Leer respuesta del servidor

            const resultado = await respuesta.json();

            console.log("Respuesta del servidor:", resultado);

            // ====================================
            // COMPROBAR ERRORES DEL SERVIDOR
            // ====================================

            if (!respuesta.ok) {

                const detalle = resultado.detalle
                    ? ` Detalle: ${resultado.detalle}`
                    : "";

                throw new Error(
                    (resultado.error || "No se pudo procesar la reserva.") +
                    detalle
                );
            }

            if (!resultado.exitoso || !resultado.codigo) {

                throw new Error(
                    "El servidor no devolvió una confirmación válida."
                );
            }

            // ====================================
            // GUARDAR RESERVA EN SESSION STORAGE
            // ====================================

            const reserva = {

                codigo: resultado.codigo,

                nombre: datos.nombre,
                correo: datos.correo,

                pelicula,
                sede,
                fecha,
                horario,

                butacas,
                cantidad,
                total,

                fechaGeneracion: new Date().toISOString()

            };

            sessionStorage.setItem(
                "reservaGenerada",
                JSON.stringify(reserva)
            );

            // ====================================
            // MOSTRAR QR Y CÓDIGO
            // ====================================

            mostrarQR(resultado.codigo, datos);

            codigoVisible.textContent =
                `Código de reserva: ${resultado.codigo}`;

            // ====================================
            // MENSAJE DE ÉXITO
            // ====================================

            mensajeFormulario.textContent =
                "¡Reserva procesada correctamente!";

            mensajeFormulario.style.color = "green";

            // Mostrar enlace para revisar el correo

            mostrarEnlaceCorreo(resultado.vistaPrevia);

            botonFinalizar.textContent = "Entrada generada";

            // ====================================
            // COMPRA TERMINADA: VOLVER AL INICIO
            // ====================================

            // Cambiar el enlace de abajo (no se toca el HTML)
            const enlaceVolver = document.querySelector(".volver-link");

            if (enlaceVolver) {
                enlaceVolver.textContent = "Volver al inicio";
                enlaceVolver.href = "/index.html";
            }

            // Borrar la compra guardada para que no se repita la reserva
            sessionStorage.removeItem("compraSeleccionada");
            sessionStorage.removeItem("butacasSeleccionadas");
            sessionStorage.removeItem("peliculaSeleccionada");

            console.log("Reserva completada correctamente.");

        } catch (error) {

            // ====================================
            // MOSTRAR ERROR REAL
            // ====================================

            console.error("Error al enviar la reserva:", error);

            if (error.message === "Failed to fetch") {

                mensajeFormulario.textContent =
                    "No se pudo conectar con el servidor. Comprueba que node server.js siga ejecutándose.";

            } else {

                mensajeFormulario.textContent =
                    error.message;

            }

            mensajeFormulario.style.color = "red";

            botonFinalizar.disabled = false;

            botonFinalizar.textContent =
                "Generar entrada y enviar";
        }

    });

});