
// ================================================
// IMAXPERIENCE - DATOS DEL COMPRADOR
// Envío al backend y generación del código QR
// ================================================

document.addEventListener("DOMContentLoaded", () => {

    const API_URL = "http://localhost:3000/api/reservas";

    const formulario = document.getElementById("formulario-comprador");
    const contenedorQR = document.getElementById("contenedor-qr");
    const mensajeFormulario = document.getElementById("mensaje-formulario");
    const botonFinalizar = document.getElementById("btn-finalizar");
    const codigoVisible = document.getElementById("codigo-visible");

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
    // GENERAR Y MOSTRAR QR
    // ============================================

    function mostrarQR(codigo, datos) {

        if (typeof QRCode === "undefined") {

            contenedorQR.textContent =
                "La reserva fue enviada, pero no se pudo mostrar el QR.";

            return;
        }

        contenedorQR.innerHTML = "";

        const contenidoQR = [
            "IMAXPERIENCE",
            `Reserva: ${codigo}`,
            `Comprador: ${datos.nombre}`,
            `Pelicula: ${pelicula}`,
            `Sede: ${sede}`,
            `Fecha: ${fecha}`,
            `Horario: ${horario}`,
            `Butacas: ${butacas.join(", ")}`,
            `Cantidad: ${cantidad}`,
            `Total: S/ ${total.toFixed(2)}`
        ].join("\n");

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
    // ENVIAR RESERVA AL BACKEND
    // ============================================

    formulario.addEventListener("submit", async (evento) => {

        evento.preventDefault();

        mensajeFormulario.textContent = "";

        if (!formulario.reportValidity()) return;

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

        // Validar celular

        if (!/^[0-9]{9}$/.test(datos.telefono)) {

            mensajeFormulario.textContent =
                "El celular debe tener exactamente 9 dígitos.";

            return;
        }

        // Validar DNI

        if (!/^[0-9]{8}$/.test(datos.dni)) {

            mensajeFormulario.textContent =
                "El DNI debe tener exactamente 8 dígitos.";

            return;
        }

        // Validar correo

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) {

            mensajeFormulario.textContent =
                "Ingresa un correo electrónico válido.";

            return;
        }

        botonFinalizar.disabled = true;
        botonFinalizar.textContent = "Enviando reserva...";

        try {

            // Enviar información al servidor

            const respuesta = await fetch(API_URL, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(datos)

            });

            const resultado = await respuesta.json().catch(() => ({}));

            if (!respuesta.ok) {

                throw new Error(
                    resultado.error || "No se pudo procesar la reserva."
                );
            }

            const codigo = resultado.codigo;

            if (!codigo) {

                throw new Error(
                    "El servidor no devolvió el código de reserva."
                );
            }

            // Guardar reserva en sesión

            const reserva = {

                codigo,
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

            // Mostrar QR y código

            mostrarQR(codigo, datos);

            codigoVisible.textContent =
                `Código de reserva: ${codigo}`;

            mensajeFormulario.textContent =
                "¡Reserva procesada! Tu entrada QR fue enviada al correo.";

            mensajeFormulario.style.color = "green";

            botonFinalizar.textContent = "Entrada enviada";

        } catch (error) {

            console.error("Error al enviar la reserva:", error);

            mensajeFormulario.textContent =
                error.message === "Failed to fetch"
                    ? "No se pudo conectar con el servidor. Comprueba que node server.js siga ejecutándose."
                    : error.message;

            mensajeFormulario.style.color = "red";

            botonFinalizar.disabled = false;

            botonFinalizar.textContent =
                "Generar entrada y enviar";
        }

    });

});
