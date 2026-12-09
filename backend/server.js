require("dotenv").config();

const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const QRCode = require("qrcode");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// ================================================
// CONFIGURACIÓN DE ETHEREAL EMAIL
// ================================================

let transporter;

async function configurarCorreo() {
    const cuentaPrueba = await nodemailer.createTestAccount();

    transporter = nodemailer.createTransport({
        host: cuentaPrueba.smtp.host,
        port: cuentaPrueba.smtp.port,
        secure: cuentaPrueba.smtp.secure,
        auth: {
            user: cuentaPrueba.user,
            pass: cuentaPrueba.pass
        }
    });

    console.log("------------------------------------");
    console.log(" ETHEREAL EMAIL CONFIGURADO");
    console.log("------------------------------------");
    console.log("Usuario de prueba:", cuentaPrueba.user);
    console.log("Los correos serán simulados.");
    console.log("------------------------------------");
}

// ================================================
// RUTA PRINCIPAL
// ================================================

app.get("/", (req, res) => {
    res.json({
        mensaje: "Servidor IMAXperience funcionando correctamente"
    });
});

// ================================================
// GENERAR Y ENVIAR ENTRADA QR
// ================================================

app.post("/api/reservas", async (req, res) => {

    // REGISTRO DE DEPURACIÓN
    console.log("================================");
    console.log("SOLICITUD RECIBIDA EN EL BACKEND");
    console.log("Datos recibidos:", req.body);
    console.log("================================");

    try {
        const {
            nombre,
            correo,
            telefono,
            dni,
            pelicula,
            sede,
            fecha,
            horario,
            butacas,
            cantidad,
            total
        } = req.body;

        // ============================================
        // VALIDAR DATOS OBLIGATORIOS
        // ============================================

        if (
            !nombre ||
            !correo ||
            !telefono ||
            !dni ||
            !pelicula ||
            !sede ||
            !fecha ||
            !horario ||
            !Array.isArray(butacas) ||
            butacas.length === 0
        ) {
            return res.status(400).json({
                exitoso: false,
                error: "Faltan datos obligatorios de la reserva."
            });
        }

        // ============================================
        // VALIDAR CORREO
        // ============================================

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
            return res.status(400).json({
                exitoso: false,
                error: "El correo electrónico no es válido."
            });
        }

        // ============================================
        // VALIDAR CELULAR
        // ============================================

        if (!/^[0-9]{9}$/.test(String(telefono))) {
            return res.status(400).json({
                exitoso: false,
                error: "El celular debe tener 9 dígitos."
            });
        }

        // ============================================
        // VALIDAR DNI
        // ============================================

        if (!/^[0-9]{8}$/.test(String(dni))) {
            return res.status(400).json({
                exitoso: false,
                error: "El DNI debe tener 8 dígitos."
            });
        }

        // ============================================
        // VALIDAR TOTAL
        // ============================================

        const totalNumerico = Number(total);

        if (!Number.isFinite(totalNumerico) || totalNumerico < 0) {
            return res.status(400).json({
                exitoso: false,
                error: "El total de la reserva no es válido."
            });
        }

        // ============================================
        // GENERAR CÓDIGO ÚNICO
        // ============================================

        const codigo = "IMAX-" +
            crypto.randomUUID()
                .replace(/-/g, "")
                .substring(0, 12)
                .toUpperCase();

        // ============================================
        // CONTENIDO DEL CÓDIGO QR
        // ============================================

        const contenidoQR = [
            "IMAXPERIENCE",
            `Reserva: ${codigo}`,
            `Comprador: ${nombre}`,
            `Correo: ${correo}`,
            `Pelicula: ${pelicula}`,
            `Sede: ${sede}`,
            `Fecha: ${fecha}`,
            `Horario: ${horario}`,
            `Butacas: ${butacas.join(", ")}`,
            `Cantidad: ${butacas.length}`,
            `Total: S/ ${totalNumerico.toFixed(2)}`
        ].join("\n");

        // ============================================
        // GENERAR IMAGEN QR
        // ============================================

        const imagenQR = await QRCode.toBuffer(contenidoQR, {
            width: 400,
            margin: 2,
            errorCorrectionLevel: "H"
        });

        // ============================================
        // CONTENIDO DEL CORREO (CON DISEÑO)
        // ============================================

        // Fecha en formato legible (si no se puede convertir, se deja tal cual)

        const fechaTexto = (() => {
            const f = new Date(`${fecha}T12:00:00`);

            return Number.isNaN(f.getTime())
                ? String(fecha)
                : f.toLocaleDateString("es-PE", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric"
                });
        })();

        const butacasTexto = butacas.join(", ");

        const filaDetalle = (etiqueta, valor) => `
            <tr>
                <td style="padding:9px 0;border-bottom:1px solid #333;color:#bbb;">
                    ${etiqueta}
                </td>
                <td style="padding:9px 0;border-bottom:1px solid #333;text-align:right;">
                    ${escaparHTML(valor)}
                </td>
            </tr>
        `;

        const html = `
            <div style="background:#10100e;padding:25px 10px;font-family:Arial,Helvetica,sans-serif;">
                <div style="max-width:520px;margin:0 auto;background:#22211e;color:#ffffff;border:1px solid #393939;border-radius:10px;padding:28px;">

                    <p style="color:#e50914;font-size:11px;font-weight:bold;letter-spacing:2px;margin:0 0 10px;">
                        IMAXPERIENCE
                    </p>

                    <h2 style="margin:0 0 6px;font-size:22px;">
                        ¡Gracias por tu compra!
                    </h2>

                    <p style="color:#bbb;font-size:13px;margin:0 0 20px;">
                        Presenta este código QR en el ingreso de la sala.
                    </p>

                    <p style="margin:0 0 20px;padding:10px;background:#151515;border:1px dashed #e50914;border-radius:6px;text-align:center;font-size:16px;font-weight:bold;letter-spacing:2px;">
                        ${escaparHTML(codigo)}
                    </p>

                    <p style="font-size:13px;line-height:1.7;margin:0 0 18px;color:#ddd;">
                        <strong>Comprador:</strong> ${escaparHTML(nombre)}<br>
                        <strong>Correo:</strong> ${escaparHTML(correo)}<br>
                        <strong>Teléfono:</strong> ${escaparHTML(telefono)}<br>
                        <strong>DNI:</strong> ${escaparHTML(dni)}
                    </p>

                    <table style="width:100%;border-collapse:collapse;font-size:13px;color:#ffffff;">
                        ${filaDetalle("Película", pelicula)}
                        ${filaDetalle("Sede", sede)}
                        ${filaDetalle("Fecha", fechaTexto)}
                        ${filaDetalle("Horario", horario)}
                        ${filaDetalle("Butacas", butacasTexto)}
                        ${filaDetalle("Cantidad", String(butacas.length))}
                        <tr>
                            <td style="padding:12px 0 0;font-weight:bold;">
                                Total
                            </td>
                            <td style="padding:12px 0 0;text-align:right;font-weight:bold;">
                                S/ ${totalNumerico.toFixed(2)}
                            </td>
                        </tr>
                    </table>

                    <div style="text-align:center;margin-top:25px;">
                        <img
                            src="cid:qr-reserva"
                            alt="Código QR de la reserva"
                            width="200"
                            height="200"
                            style="background:#ffffff;border-radius:8px;">
                    </div>

                </div>
            </div>
        `;

        // ============================================
        // ENVIAR CORREO DE PRUEBA
        // ============================================

        console.log("Generando y enviando correo de prueba...");

        const info = await transporter.sendMail({
            from: '"IMAXperience" <reservas@imaxperience.com>',
            to: correo,

            subject: `Tu entrada digital IMAXperience - ${codigo}`,

            text: `
¡Gracias por tu compra en IMAXperience!

Código de reserva: ${codigo}

Comprador: ${nombre}
Correo: ${correo}
Teléfono: ${telefono}
DNI: ${dni}

Película: ${pelicula}
Sede: ${sede}
Fecha: ${fechaTexto}
Horario: ${horario}

Butacas: ${butacasTexto}
Cantidad: ${butacas.length}

Total: S/ ${totalNumerico.toFixed(2)}

Adjuntamos tu código QR de entrada.

¡Gracias por elegir IMAXperience!
            `,

            html: html,

            attachments: [
                {
                    filename: `${codigo}.png`,
                    content: imagenQR,
                    contentType: "image/png",
                    cid: "qr-reserva"
                }
            ]
        });

        // ============================================
        // VISTA PREVIA DEL CORREO
        // ============================================

        const enlaceCorreo = nodemailer.getTestMessageUrl(info);

        console.log("------------------------------------");
        console.log("RESERVA GENERADA CORRECTAMENTE");
        console.log("------------------------------------");
        console.log("Código:", codigo);
        console.log("Destinatario de prueba:", correo);
        console.log("Vista previa del correo:");
        console.log(enlaceCorreo);
        console.log("------------------------------------");

        // ============================================
        // RESPUESTA AL FRONTEND
        // ============================================

        return res.status(200).json({
            exitoso: true,
            mensaje: "Entrada de prueba generada correctamente.",
            codigo: codigo,
            vistaPrevia: enlaceCorreo
        });

    } catch (error) {

        console.error("------------------------------------");
        console.error("ERROR EN LA RESERVA");
        console.error("Mensaje:", error.message);
        console.error("Detalle:", error);
        console.error("------------------------------------");

        return res.status(500).json({
            exitoso: false,
            error: "No se pudo generar o enviar la entrada.",
            detalle: error.message
        });
    }
});

// ================================================
// GENERAR Y ENVIAR COMPROBANTE DE ALIMENTOS Y BEBIDAS
// ================================================

const SEDES_VALIDAS = [
    "Mallplaza Comas",
    "Plaza Norte",
    "Jockey Plaza",
    "San Miguel"
];

const MAX_UNIDADES_PEDIDO = 10;

// Evita que el texto escrito por el cliente rompa el HTML del correo.

function escaparHTML(texto) {
    return String(texto).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[caracter]));
}

app.post("/api/pedidos", async (req, res) => {

    // REGISTRO DE DEPURACIÓN
    console.log("================================");
    console.log("PEDIDO DE ALIMENTOS RECIBIDO");
    console.log("Datos recibidos:", req.body);
    console.log("================================");

    try {
        const { nombre, correo, telefono, dni, sede, productos } = req.body;

        const nombreLimpio = String(nombre || "").trim();
        const correoLimpio = String(correo || "").trim();
        const telefonoLimpio = String(telefono || "").trim();
        const dniLimpio = String(dni || "").trim();
        const sedeLimpia = String(sede || "").trim();

        // ============================================
        // VALIDAR DATOS OBLIGATORIOS
        // ============================================

        if (
            !nombreLimpio ||
            !correoLimpio ||
            !telefonoLimpio ||
            !dniLimpio ||
            !sedeLimpia ||
            !Array.isArray(productos) ||
            productos.length === 0
        ) {
            return res.status(400).json({
                exitoso: false,
                error: "Faltan datos obligatorios del pedido."
            });
        }

        if (nombreLimpio.length > 100) {
            return res.status(400).json({
                exitoso: false,
                error: "El nombre es demasiado largo."
            });
        }

        // ============================================
        // VALIDAR CORREO, CELULAR Y DNI
        // ============================================

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
            return res.status(400).json({
                exitoso: false,
                error: "El correo electrónico no es válido."
            });
        }

        if (!/^[0-9]{9}$/.test(telefonoLimpio)) {
            return res.status(400).json({
                exitoso: false,
                error: "El celular debe tener 9 dígitos."
            });
        }

        if (!/^[0-9]{8}$/.test(dniLimpio)) {
            return res.status(400).json({
                exitoso: false,
                error: "El DNI debe tener 8 dígitos."
            });
        }

        // ============================================
        // VALIDAR SEDE
        // ============================================

        if (!SEDES_VALIDAS.includes(sedeLimpia)) {
            return res.status(400).json({
                exitoso: false,
                error: "La sede seleccionada no es válida."
            });
        }

        // ============================================
        // VALIDAR PRODUCTOS (no se confía en el navegador)
        // ============================================

        if (productos.length > 40) {
            return res.status(400).json({
                exitoso: false,
                error: "El pedido tiene demasiados productos."
            });
        }

        const items = productos.map(producto => ({
            nombre: String((producto && producto.nombre) || "")
                .trim()
                .slice(0, 80),
            tipo: String((producto && producto.tipo) || "")
                .trim()
                .slice(0, 40),
            cantidad: Number(producto && producto.cantidad)
        }));

        const hayItemsInvalidos = items.some(item => {
            return (
                !item.nombre ||
                !Number.isInteger(item.cantidad) ||
                item.cantidad < 1
            );
        });

        if (hayItemsInvalidos) {
            return res.status(400).json({
                exitoso: false,
                error: "Los productos del pedido no son válidos."
            });
        }

        const totalUnidades = items.reduce((suma, item) => {
            return suma + item.cantidad;
        }, 0);

        if (totalUnidades > MAX_UNIDADES_PEDIDO) {
            return res.status(400).json({
                exitoso: false,
                error: `Solo puedes comprar un máximo de ${MAX_UNIDADES_PEDIDO} unidades.`
            });
        }

        // ============================================
        // GENERAR CÓDIGO ÚNICO
        // ============================================

        const codigo = "SNACK-" +
            crypto.randomUUID()
                .replace(/-/g, "")
                .substring(0, 12)
                .toUpperCase();

        // ============================================
        // CONTENIDO DEL CÓDIGO QR
        // ============================================

        const listaProductos = items
            .map(item => `${item.cantidad} x ${item.nombre}`)
            .join("\n");

        const contenidoQR = [
            "IMAXPERIENCE FOOD",
            `Pedido: ${codigo}`,
            `Comprador: ${nombreLimpio}`,
            `Correo: ${correoLimpio}`,
            `Sede: ${sedeLimpia}`,
            "Productos:",
            listaProductos,
            `Cantidad: ${totalUnidades}`
        ].join("\n");

        // ============================================
        // GENERAR IMAGEN QR
        // ============================================

        const imagenQR = await QRCode.toBuffer(contenidoQR, {
            width: 400,
            margin: 2,
            errorCorrectionLevel: "H"
        });

        // ============================================
        // CONTENIDO DEL CORREO
        // ============================================

        const textoProductos = items
            .map(item => {
                const tipo = item.tipo ? ` (${item.tipo})` : "";
                return `- ${item.cantidad} x ${item.nombre}${tipo}`;
            })
            .join("\n");

        const filasHTML = items.map(item => `
            <tr>
                <td style="padding:9px 0;border-bottom:1px solid #333;">
                    ${escaparHTML(item.nombre)}
                    ${item.tipo
                        ? `<span style="color:#888;font-size:12px;">
                               (${escaparHTML(item.tipo)})
                           </span>`
                        : ""}
                </td>
                <td style="padding:9px 0;border-bottom:1px solid #333;text-align:right;white-space:nowrap;">
                    × ${item.cantidad}
                </td>
            </tr>
        `).join("");

        const html = `
            <div style="background:#10100e;padding:25px 10px;font-family:Arial,Helvetica,sans-serif;">
                <div style="max-width:520px;margin:0 auto;background:#22211e;color:#ffffff;border:1px solid #393939;border-radius:10px;padding:28px;">

                    <p style="color:#e50914;font-size:11px;font-weight:bold;letter-spacing:2px;margin:0 0 10px;">
                        IMAXPERIENCE FOOD
                    </p>

                    <h2 style="margin:0 0 6px;font-size:22px;">
                        ¡Gracias por tu compra!
                    </h2>

                    <p style="color:#bbb;font-size:13px;margin:0 0 20px;">
                        Presenta este comprobante en el stand de
                        alimentos y bebidas de tu sede.
                    </p>

                    <p style="margin:0 0 20px;padding:10px;background:#151515;border:1px dashed #e50914;border-radius:6px;text-align:center;font-size:16px;font-weight:bold;letter-spacing:2px;">
                        ${escaparHTML(codigo)}
                    </p>

                    <p style="font-size:13px;line-height:1.7;margin:0 0 18px;color:#ddd;">
                        <strong>Comprador:</strong> ${escaparHTML(nombreLimpio)}<br>
                        <strong>Correo:</strong> ${escaparHTML(correoLimpio)}<br>
                        <strong>Teléfono:</strong> ${escaparHTML(telefonoLimpio)}<br>
                        <strong>DNI:</strong> ${escaparHTML(dniLimpio)}<br>
                        <strong>Sede:</strong> ${escaparHTML(sedeLimpia)}
                    </p>

                    <table style="width:100%;border-collapse:collapse;font-size:13px;color:#ffffff;">
                        ${filasHTML}
                        <tr>
                            <td style="padding:12px 0 0;font-weight:bold;">
                                Total de unidades
                            </td>
                            <td style="padding:12px 0 0;text-align:right;font-weight:bold;">
                                ${totalUnidades}
                            </td>
                        </tr>
                    </table>

                    <div style="text-align:center;margin-top:25px;">
                        <img
                            src="cid:qr-pedido"
                            alt="Código QR del pedido"
                            width="200"
                            height="200"
                            style="background:#ffffff;border-radius:8px;">
                    </div>

                </div>
            </div>
        `;

        // ============================================
        // ENVIAR CORREO DE PRUEBA
        // ============================================

        console.log("Generando y enviando comprobante de prueba...");

        const info = await transporter.sendMail({
            from: '"IMAXperience" <reservas@imaxperience.com>',
            to: correoLimpio,

            subject: `Tu comprobante de alimentos IMAXperience - ${codigo}`,

            text: `
¡Gracias por tu compra en IMAXperience Food!

Código de pedido: ${codigo}

Comprador: ${nombreLimpio}
Correo: ${correoLimpio}
Teléfono: ${telefonoLimpio}
DNI: ${dniLimpio}

Sede: ${sedeLimpia}

Productos:
${textoProductos}

Total de unidades: ${totalUnidades}

Adjuntamos tu código QR.
Preséntalo en el stand de alimentos y bebidas de tu sede.

¡Gracias por elegir IMAXperience!
            `,

            html: html,

            attachments: [
                {
                    filename: `${codigo}.png`,
                    content: imagenQR,
                    contentType: "image/png",
                    cid: "qr-pedido"
                }
            ]
        });

        // ============================================
        // VISTA PREVIA DEL CORREO
        // ============================================

        const enlaceCorreo = nodemailer.getTestMessageUrl(info);

        console.log("------------------------------------");
        console.log("PEDIDO DE ALIMENTOS GENERADO");
        console.log("------------------------------------");
        console.log("Código:", codigo);
        console.log("Destinatario de prueba:", correoLimpio);
        console.log("Vista previa del correo:");
        console.log(enlaceCorreo);
        console.log("------------------------------------");

        // ============================================
        // RESPUESTA AL FRONTEND
        // ============================================

        return res.status(200).json({
            exitoso: true,
            mensaje: "Comprobante de prueba generado correctamente.",
            codigo: codigo,
            vistaPrevia: enlaceCorreo
        });

    } catch (error) {

        console.error("------------------------------------");
        console.error("ERROR EN EL PEDIDO DE ALIMENTOS");
        console.error("Mensaje:", error.message);
        console.error("Detalle:", error);
        console.error("------------------------------------");

        return res.status(500).json({
            exitoso: false,
            error: "No se pudo generar o enviar el comprobante.",
            detalle: error.message
        });
    }
});

// ================================================
// INICIAR SERVIDOR
// ================================================

async function iniciarServidor() {
    try {
        await configurarCorreo();

        app.listen(PORT, () => {
            console.log("------------------------------------");
            console.log(" IMAXPERIENCE - BACKEND");
            console.log("------------------------------------");
            console.log(`Servidor activo en http://localhost:${PORT}`);
            console.log("------------------------------------");
        });

    } catch (error) {
        console.error("No se pudo iniciar el servidor:", error.message);
    }
}

iniciarServidor();