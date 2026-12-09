
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const QRCode = require("qrcode");

const app = express();
const PORT = process.env.PORT || 3000;

// ================================================
// CONFIGURACIÓN DEL SERVIDOR
// ================================================

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// ================================================
// CONFIGURACIÓN DEL CORREO
// ================================================

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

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

        // Validar datos obligatorios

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

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
            return res.status(400).json({
                error: "El correo electrónico no es válido."
            });
        }

        if (!/^[0-9]{9}$/.test(telefono)) {
            return res.status(400).json({
                error: "El celular debe tener 9 dígitos."
            });
        }

        if (!/^[0-9]{8}$/.test(dni)) {
            return res.status(400).json({
                error: "El DNI debe tener 8 dígitos."
            });
        }

        // Generar código único

        const codigo = "IMAX-" +
            require("crypto").randomUUID()
                .replace(/-/g, "")
                .substring(0, 12)
                .toUpperCase();

        // Crear contenido del QR

        const contenidoQR = [
            "IMAXPERIENCE",
            `Reserva: ${codigo}`,
            `Comprador: ${nombre}`,
            `Pelicula: ${pelicula}`,
            `Sede: ${sede}`,
            `Fecha: ${fecha}`,
            `Horario: ${horario}`,
            `Butacas: ${butacas.join(", ")}`,
            `Cantidad: ${butacas.length}`,
            `Total: S/ ${Number(total).toFixed(2)}`
        ].join("\n");

        // Generar QR en memoria

        const imagenQR = await QRCode.toBuffer(contenidoQR, {
            width: 400,
            margin: 2,
            errorCorrectionLevel: "H"
        });

        // Preparar correo

        const destinatarios = [correo];

        if (process.env.ADMIN_EMAIL) {
            destinatarios.push(process.env.ADMIN_EMAIL);
        }

        // Enviar entrada

        await transporter.sendMail({
            from: `"IMAXperience" <${process.env.SMTP_USER}>`,
            to: correo,
            cc: process.env.ADMIN_EMAIL || undefined,
            subject: `Tu entrada digital IMAXperience - ${codigo}`,

            text: `
¡Gracias por tu compra en IMAXperience!

Código de reserva: ${codigo}

Película: ${pelicula}
Sede: ${sede}
Fecha: ${fecha}
Horario: ${horario}
Butacas: ${butacas.join(", ")}
Cantidad: ${butacas.length}
Total: S/ ${Number(total).toFixed(2)}

Adjuntamos tu código QR de entrada.
            `,

            attachments: [{
                filename: `${codigo}.png`,
                content: imagenQR,
                contentType: "image/png"
            }]
        });

        // Respuesta al frontend

        return res.status(200).json({
            exitoso: true,
            mensaje: "Entrada enviada correctamente.",
            codigo: codigo
        });

    } catch (error) {

        console.error("Error en la reserva:", error);

        return res.status(500).json({
            error: "No se pudo generar o enviar la entrada."
        });
    }
});

// ================================================
// INICIAR SERVIDOR
// ================================================

app.listen(PORT, () => {
    console.log("------------------------------------");
    console.log(" IMAXPERIENCE - BACKEND");
    console.log("------------------------------------");
    console.log(`Servidor activo en http://localhost:${PORT}`);
});
