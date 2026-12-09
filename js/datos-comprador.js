
// ================================================
// IMAXPERIENCE - DATOS DEL COMPRADOR
// Generación de reserva y código QR
// ================================================

document.addEventListener("DOMContentLoaded", () => {

    const formulario = document.getElementById("formulario-comprador");
    const contenedorQR = document.getElementById("contenedor-qr");
    const mensajeQR = document.getElementById("mensaje-qr");
    const mensajeFormulario = document.getElementById("mensaje-formulario");
    const botonFinalizar = document.getElementById("btn-finalizar");
    const archivoQR = document.getElementById("archivo-qr");

    // --------------------------------------------
    // RECUPERAR INFORMACIÓN DE LA COMPRA
    // --------------------------------------------

    let compra = {};

    try {
        compra = JSON.parse(
            sessionStorage.getItem("compraSeleccionada")
        ) || {};
    } catch (error) {
        console.error("No se pudo recuperar la compra:", error);
    }

    if (!compra.butacas || compra.butacas.length === 0) {
        mensajeFormulario.textContent =
            "No encontramos butacas seleccionadas. Regresa a la selección.";

        botonFinalizar.disabled = true;
        return;
    }

    const pelicula = compra.pelicula || "Película no especificada";
    const sede = compra.sede || "Sede no especificada";
    const horario = compra.horario || "Horario no especificado";
    const fecha = compra.fecha || "Fecha no especificada";
    const butacas = compra.butacas;
    const cantidad = compra.cantidadButacas || butacas.length;
    const total = Number(compra.total || 0);

    // --------------------------------------------
    // MOSTRAR RESUMEN DE LA COMPRA
    // --------------------------------------------

    document.getElementById("resumen-pelicula").textContent = pelicula;
    document.getElementById("resumen-sede").textContent = sede;
    document.getElementById("resumen-horario").textContent = horario;
    document.getElementById("resumen-butacas").textContent = butacas.join(", ");
    document.getElementById("resumen-cantidad").textContent = cantidad;
    document.getElementById("resumen-total").textContent =
        `S/ ${total.toFixed(2)}`;

    document.getElementById("resumen-fecha").textContent = fecha
        ? new Date(fecha + "T12:00:00").toLocaleDateString("es-PE", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        })
        : "Fecha no especificada";

    // --------------------------------------------
    // GENERAR CÓDIGO ÚNICO DE RESERVA
    // --------------------------------------------

    function generarCodigoReserva() {
        if (window.crypto && crypto.randomUUID) {
            return "IMAX-" + crypto.randomUUID()
                .replaceAll("-", "")
                .substring(0, 12)
                .toUpperCase();
        }

        return "IMAX-" + Date.now().toString(36).toUpperCase()
            + Math.random().toString(36).substring(2, 6).toUpperCase();
    }

    // --------------------------------------------
    // PREPARAR LOS DATOS QUE SE ENVIARÁN POR EMAIL
    // --------------------------------------------

    function completarDatosEmail(codigo) {
        document.getElementById("codigo-reserva-email").value = codigo;
        document.getElementById("email-pelicula").value = pelicula;
        document.getElementById("email-sede").value = sede;
        document.getElementById("email-fecha").value = fecha;
        document.getElementById("email-horario").value = horario;
        document.getElementById("email-butacas").value = butacas.join(", ");
        document.getElementById("email-cantidad").value = cantidad;
        document.getElementById("email-total").value =
            `S/ ${total.toFixed(2)}`;
    }

    // --------------------------------------------
    // CREAR EL QR Y CONVERTIRLO EN PNG
    // --------------------------------------------

    function generarQR(codigo) {

        return new Promise((resolve, reject) => {

            contenedorQR.innerHTML = "";

            const contenidoQR = [
                "IMAXPERIENCE",
                `Reserva: ${codigo}`,
                `Pelicula: ${pelicula}`,
                `Sede: ${sede}`,
                `Fecha: ${fecha}`,
                `Horario: ${horario}`,
                `Butacas: ${butacas.join(", ")}`,
                `Cantidad: ${cantidad}`,
                `Total: S/ ${total.toFixed(2)}`
            ].join("\n");

            try {

                new QRCode(contenedorQR, {
                    text: contenidoQR,
                    width: 200,
                    height: 200,
                    colorDark: "#000000",
                    colorLight: "#ffffff",
                    correctLevel: QRCode.CorrectLevel.H
                });

                // La librería crea el canvas del código QR.
                const canvas = contenedorQR.querySelector("canvas");

                if (!canvas) {
                    reject(new Error("No se pudo crear la imagen QR."));
                    return;
                }

                canvas.toBlob((blob) => {

                    if (!blob) {
                        reject(new Error("No se pudo convertir el QR a PNG."));
                        return;
                    }

                    const archivo = new File(
                        [blob],
                        `${codigo}.png`,
                        { type: "image/png" }
                    );

                    resolve(archivo);

                }, "image/png");

            } catch (error) {
                reject(error);
            }

        });
    }

    // --------------------------------------------
    // VALIDAR Y ENVIAR FORMULARIO
    // --------------------------------------------

    formulario.addEventListener("submit", async (evento) => {

        evento.preventDefault();

        mensajeFormulario.textContent = "";

        const nombre = document.getElementById("nombre").value.trim();
        const correo = document.getElementById("correo").value.trim();
        const telefono = document.getElementById("telefono").value.trim();
        const dni = document.getElementById("dni").value.trim();

        if (!nombre || !correo || !telefono || !dni) {
            mensajeFormulario.textContent =
                "Completa todos los campos antes de continuar.";
            return;
        }

        if (!/^[0-9]{9}$/.test(telefono)) {
            mensajeFormulario.textContent =
                "El celular debe tener exactamente 9 dígitos.";
            return;
        }

        if (!/^[0-9]{8}$/.test(dni)) {
            mensajeFormulario.textContent =
                "El DNI debe tener exactamente 8 dígitos.";
            return;
        }

        if (typeof QRCode === "undefined") {
            mensajeFormulario.textContent =
                "No se pudo cargar la herramienta para generar el QR.";
            return;
        }

        botonFinalizar.disabled = true;
        botonFinalizar.textContent = "Generando tu entrada...";

        try {

            const codigo = generarCodigoReserva();

            completarDatosEmail(codigo);

            document.getElementById("correo-respuesta").value = correo;

            // Generar la imagen QR.
            const archivo = await generarQR(codigo);

            // Convertir la imagen en un archivo adjunto del formulario.
            const transferencia = new DataTransfer();
            transferencia.items.add(archivo);
            archivoQR.files = transferencia.files;

            // Guardar la reserva de demostración en esta sesión.
            const reserva = {
                codigo: codigo,
                nombre: nombre,
                pelicula: pelicula,
                sede: sede,
                fecha: fecha,
                horario: horario,
                butacas: butacas,
                cantidad: cantidad,
                total: total,
                fechaGeneracion: new Date().toISOString()
            };

            sessionStorage.setItem(
                "reservaGenerada",
                JSON.stringify(reserva)
            );

            document.getElementById("codigo-visible").textContent =
                `Código de reserva: ${codigo}`;

            mensajeQR.textContent = "¡Tu QR está listo!";

            // Envío normal multipart a FormSubmit.
            // Así se adjunta el PNG al correo.
            botonFinalizar.textContent = "Enviando...";
            HTMLFormElement.prototype.submit.call(formulario);

        } catch (error) {

            console.error("Error al generar la entrada:", error);

            mensajeFormulario.textContent =
                "Ocurrió un error al generar el QR. Inténtalo nuevamente.";

            botonFinalizar.disabled = false;
            botonFinalizar.textContent = "Generar entrada y enviar";
        }

    });

});
