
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

        // VALIDAR DATOS OBLIGATORIOS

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
                error: "Faltan datos obligatorios de la reserva."
            });
        }

        // VALIDAR CORREO

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
            return res.status(400).json({
                error: "El correo electrónico no es válido."
            });
        }

        // VALIDAR CELULAR

        if (!/^[0-9]{9}$/.test(telefono)) {
            return res.status(400).json({
                error: "El celular debe tener 9 dígitos."
            });
        }

        // VALIDAR DNI

        if (!/^[0-9]{8}$/.test(dni)) {
            return res.status(400).json({
                error: "El DNI debe tener 8 dígitos."
            });
        }

        // VALIDAR TOTAL

        const totalNumerico = Number(total);

        if (!Number.isFinite(totalNumerico) || totalNumerico < 0) {
            return res.status(400).json({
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
        // ENVIAR CORREO DE PRUEBA
        // ============================================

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
Fecha: ${fecha}
Horario: ${horario}

Butacas: ${butacas.join(", ")}
Cantidad: ${butacas.length}

Total: S/ ${totalNumerico.toFixed(2)}

Adjuntamos tu código QR de entrada.

¡Gracias por elegir IMAXperience!
            `,

            attachments: [
                {
                    filename: `${codigo}.png`,
                    content: imagenQR,
                    contentType: "image/png"
                }
            ]
        });

        // ============================================
        // MOSTRAR ENLACE DE VISTA PREVIA
        // ============================================

        const enlaceCorreo = nodemailer.getTestMessageUrl(info);

        console.log("------------------------------------");
        console.log(" RESERVA GENERADA CORRECTAMENTE");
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
        console.error("Error en la reserva:", error);

        return res.status(500).json({
            error: "No se pudo generar o enviar la entrada.",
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
        });

    } catch (error) {
        console.error("No se pudo iniciar el servidor:", error);
    }
}

iniciarServidor();
