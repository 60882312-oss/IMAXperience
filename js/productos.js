// ==========================================
// IMAXPERIENCE
// SISTEMA DE PRODUCTOS Y CARRITO
// Archivo: productos.js
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // CONFIGURACIÓN
    // ======================================

    const MAX_PRODUCTOS = 10;

    // Dirección del backend (server.js).

    const API_URL = "http://localhost:3000";

    const sedes = [
        "Mallplaza Comas",
        "Plaza Norte",
        "Jockey Plaza",
        "San Miguel"
    ];

    let carrito = [];
    let productoActual = null;
    let cantidadSeleccionada = 1;
    let sedeSeleccionada = "";
    let enviandoPedido = false;

    // Si la persona prefiere menos movimiento, se omiten las animaciones.

    const reducirMovimiento = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // ======================================
    // ELEMENTOS HTML
    // ======================================

    const modal = document.createElement("div");

    modal.className = "modal-productos";

    modal.innerHTML = `
        <div class="contenido-modal">

            <button
                class="cerrar-modal"
                type="button"
                aria-label="Cerrar ventana"
            >
                ×
            </button>

            <div id="contenido-modal-dinamico"></div>

        </div>
    `;

    document.body.appendChild(modal);

    const contenidoModal = modal.querySelector(
        "#contenido-modal-dinamico"
    );

    // Botón flotante del carrito

    const botonCarrito = document.createElement("button");

    botonCarrito.className = "carrito-flotante";
    botonCarrito.type = "button";
    botonCarrito.setAttribute("aria-label", "Abrir carrito");

    botonCarrito.innerHTML = `
        🛒
        <span class="carrito-contador">0</span>
    `;

    document.body.appendChild(botonCarrito);

    const contadorCarrito = botonCarrito.querySelector(
        ".carrito-contador"
    );

    // Mensaje emergente (toast)

    const toast = document.createElement("div");

    toast.className = "toast-carrito";
    toast.setAttribute("role", "status");

    document.body.appendChild(toast);

    let temporizadorToast;


    // ======================================
    // FUNCIONES AUXILIARES
    // ======================================

    function escaparHTML(texto) {

        return String(texto).replace(/[&<>"']/g, caracter => {

            const entidades = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entidades[caracter];

        });

    }


    function obtenerTotalCarrito() {

        return carrito.reduce((total, producto) => {
            return total + producto.cantidad;
        }, 0);

    }


    function obtenerProducto(id) {

        return carrito.find(producto => producto.id === id);

    }


    function actualizarContador() {

        const total = obtenerTotalCarrito();

        contadorCarrito.textContent = total;

        // Onda suave mientras el carrito tenga productos.

        botonCarrito.classList.toggle("con-productos", total > 0);

    }


    function crearOpcionesSedes() {

        return `
            <option value="">Selecciona una sede</option>

            ${sedes.map(sede => `
                <option value="${escaparHTML(sede)}">
                    ${escaparHTML(sede)}
                </option>
            `).join("")}
        `;

    }


    // ======================================
    // ANIMACIONES
    // ======================================

    // Reinicia una animación CSS aunque ya se haya ejecutado antes.

    function reiniciarAnimacion(elemento, clase) {

        if (!elemento) {
            return;
        }

        elemento.classList.remove(clase);

        // Fuerza al navegador a recalcular el estilo.
        void elemento.offsetWidth;

        elemento.classList.add(clase);

    }


    function mostrarToast(mensaje) {

        toast.textContent = mensaje;

        toast.classList.add("mostrar");

        clearTimeout(temporizadorToast);

        temporizadorToast = setTimeout(() => {
            toast.classList.remove("mostrar");
        }, 2600);

    }


    function animarCarrito() {

        if (reducirMovimiento) {
            return;
        }

        reiniciarAnimacion(botonCarrito, "rebote");
        reiniciarAnimacion(contadorCarrito, "pulso");

    }


    // La imagen del producto "vuela" hasta el botón del carrito.

    function volarAlCarrito(origen, src, alTerminar) {

        if (reducirMovimiento || !origen || !botonCarrito.animate) {

            alTerminar();

            return;

        }

        const destino = botonCarrito.getBoundingClientRect();

        const volador = document.createElement("img");

        volador.src = src;
        volador.alt = "";
        volador.className = "producto-volador";

        volador.style.left = origen.left + "px";
        volador.style.top = origen.top + "px";
        volador.style.width = origen.width + "px";
        volador.style.height = origen.height + "px";

        document.body.appendChild(volador);

        const dx =
            (destino.left + destino.width / 2) -
            (origen.left + origen.width / 2);

        const dy =
            (destino.top + destino.height / 2) -
            (origen.top + origen.height / 2);

        const animacion = volador.animate([

            {
                transform: "translate(0, 0) scale(1)",
                opacity: 1
            },

            {
                transform:
                    `translate(${dx * 0.5}px, ${dy * 0.5 - 80}px) scale(0.55)`,
                opacity: 1,
                offset: 0.5
            },

            {
                transform: `translate(${dx}px, ${dy}px) scale(0.1)`,
                opacity: 0.4
            }

        ], {

            duration: 750,
            easing: "cubic-bezier(0.45, 0.05, 0.55, 0.95)",
            fill: "forwards"

        });

        animacion.onfinish = () => {

            volador.remove();

            alTerminar();

        };

    }


    // ======================================
    // ABRIR Y CERRAR MODAL
    // ======================================

    function abrirModal() {

        modal.classList.add("activo");
        document.body.style.overflow = "hidden";

    }


    function cerrarModal() {

        modal.classList.remove("activo");
        document.body.style.overflow = "";

    }


    modal.querySelector(".cerrar-modal").addEventListener(
        "click",
        cerrarModal
    );


    modal.addEventListener("click", evento => {

        if (evento.target === modal) {
            cerrarModal();
        }

    });


    document.addEventListener("keydown", evento => {

        if (
            evento.key === "Escape" &&
            modal.classList.contains("activo")
        ) {
            cerrarModal();
        }

    });


    // ======================================
    // ABRIR PRODUCTO SELECCIONADO
    // ======================================

    function abrirProducto(tarjeta) {

        const imagen = tarjeta.querySelector(
            ".producto-imagen img"
        );

        const titulo = tarjeta.querySelector(
            ".producto-info h3"
        );

        const descripcion = tarjeta.querySelector(
            ".producto-info p"
        );

        const tipo = tarjeta.querySelector(
            ".producto-tipo"
        );

        if (!imagen || !titulo) {
            return;
        }

        productoActual = {

            id: tarjeta.dataset.productoId,

            nombre: titulo.textContent.trim(),

            descripcion: descripcion
                ? descripcion.textContent.trim()
                : "",

            imagen: imagen.src,

            tipo: tipo
                ? tipo.textContent.trim()
                : ""

        };

        cantidadSeleccionada = 1;

        renderizarModalProducto();

        abrirModal();

    }


    // ======================================
    // MOSTRAR VENTANA DEL PRODUCTO
    // ======================================

    function renderizarModalProducto() {

        const total = obtenerTotalCarrito();

        const disponibles = MAX_PRODUCTOS - total;

        contenidoModal.innerHTML = `

            <div class="modal-etiqueta">
                IMAXPERIENCE FOOD
            </div>

            <img
                class="modal-imagen"
                src="${escaparHTML(productoActual.imagen)}"
                alt="${escaparHTML(productoActual.nombre)}"
            >

            <h2 class="modal-titulo">
                ${escaparHTML(productoActual.nombre)}
            </h2>

            <p class="modal-descripcion">
                ${escaparHTML(productoActual.descripcion)}
            </p>

            <label
                class="modal-campo"
                for="selector-sede"
            >
                SELECCIONA TU SEDE
            </label>

            <select
                class="modal-select"
                id="selector-sede"
            >
                ${crearOpcionesSedes()}
            </select>

            <div class="modal-cantidad">

                <span>Cantidad</span>

                <div class="controles-cantidad">

                    <button
                        class="boton-cantidad"
                        type="button"
                        data-accion="disminuir"
                    >
                        −
                    </button>

                    <span class="numero-cantidad">
                        ${cantidadSeleccionada}
                    </span>

                    <button
                        class="boton-cantidad"
                        type="button"
                        data-accion="aumentar"
                    >
                        +
                    </button>

                </div>

            </div>

            <p class="modal-aviso">
                Puedes comprar un máximo de ${MAX_PRODUCTOS}
                unidades en total.

                Actualmente tienes ${total} unidades
                en tu carrito y puedes agregar ${disponibles} más.
            </p>

            <button
                class="boton-principal"
                type="button"
                id="agregar-carrito"
            >
                AGREGAR AL CARRITO
            </button>

        `;

        const selector = contenidoModal.querySelector(
            "#selector-sede"
        );

        selector.value = sedeSeleccionada;

        // Mantener la misma sede durante una compra.

        selector.disabled = carrito.length > 0;

        actualizarControlesProducto();

    }


    // ======================================
    // CONTROLAR CANTIDAD DEL PRODUCTO
    // ======================================

    function actualizarControlesProducto() {

        const total = obtenerTotalCarrito();

        const maximo = MAX_PRODUCTOS - total;

        const numero = contenidoModal.querySelector(
            ".numero-cantidad"
        );

        const botonMenos = contenidoModal.querySelector(
            '[data-accion="disminuir"]'
        );

        const botonMas = contenidoModal.querySelector(
            '[data-accion="aumentar"]'
        );

        const botonAgregar = contenidoModal.querySelector(
            "#agregar-carrito"
        );

        numero.textContent = cantidadSeleccionada;

        botonMenos.disabled = cantidadSeleccionada <= 1;

        botonMas.disabled = cantidadSeleccionada >= maximo;

        botonAgregar.disabled = maximo < 1;

        if (maximo < 1) {

            botonAgregar.textContent =
                "LÍMITE DE 10 UNIDADES ALCANZADO";

        } else {

            botonAgregar.textContent =
                "AGREGAR AL CARRITO";

        }

    }


    // ======================================
    // SELECCIONAR SEDE
    // ======================================

    contenidoModal.addEventListener("change", evento => {

        if (evento.target.id === "selector-sede") {

            sedeSeleccionada = evento.target.value;

            evento.target.classList.remove("error");

        }

    });


    // ======================================
    // AGREGAR PRODUCTO AL CARRITO
    // ======================================

    function agregarAlCarrito() {

        const selector = contenidoModal.querySelector(
            "#selector-sede"
        );

        if (selector && !sedeSeleccionada) {
            sedeSeleccionada = selector.value;
        }

        if (!sedeSeleccionada) {

            // El selector se sacude y se avisa con el mensaje emergente.

            if (selector) {

                reiniciarAnimacion(selector, "error");

                selector.focus();

            }

            mostrarToast(
                "Por favor, selecciona una sede antes de continuar."
            );

            return;

        }

        const total = obtenerTotalCarrito();

        if (total + cantidadSeleccionada > MAX_PRODUCTOS) {

            mostrarToast(
                "Solo puedes comprar un máximo de 10 unidades."
            );

            return;

        }

        // Datos para la animación (antes de cerrar la ventana).

        const imagenModal = contenidoModal.querySelector(
            ".modal-imagen"
        );

        const origen = imagenModal
            ? imagenModal.getBoundingClientRect()
            : null;

        const srcAgregado = productoActual.imagen;

        const nombreAgregado = productoActual.nombre;

        const cantidadAgregada = cantidadSeleccionada;

        const productoExistente = obtenerProducto(
            productoActual.id
        );

        if (productoExistente) {

            productoExistente.cantidad += cantidadSeleccionada;

        } else {

            carrito.push({

                ...productoActual,

                cantidad: cantidadSeleccionada

            });

        }

        actualizarContador();

        cerrarModal();

        volarAlCarrito(origen, srcAgregado, () => {

            animarCarrito();

            mostrarToast(
                cantidadAgregada + " × " + nombreAgregado +
                " agregado al carrito"
            );

        });

    }


    // ======================================
    // MODIFICAR CANTIDADES DEL CARRITO
    // ======================================

    function modificarCarrito(id, accion) {

        const producto = obtenerProducto(id);

        if (!producto) {
            return;
        }

        if (accion === "aumentar") {

            if (obtenerTotalCarrito() >= MAX_PRODUCTOS) {

                mostrarToast(
                    "Has alcanzado el límite de 10 unidades."
                );

                return;

            }

            producto.cantidad++;

        }

        if (accion === "disminuir") {

            producto.cantidad--;

            if (producto.cantidad <= 0) {

                carrito = carrito.filter(item => {
                    return item.id !== id;
                });

            }

        }

        if (accion === "eliminar") {

            carrito = carrito.filter(item => {
                return item.id !== id;
            });

        }

        // Si el carrito queda vacío, se libera la sede.

        if (carrito.length === 0) {

            sedeSeleccionada = "";

        }

        actualizarContador();

        renderizarCarrito();

    }


    // ======================================
    // MOSTRAR CARRITO
    // ======================================

    function renderizarCarrito(animarEntrada = false) {

        let contenido = `

            <div class="modal-etiqueta">
                IMAXPERIENCE FOOD
            </div>

            <h2 class="modal-titulo">
                Tu carrito de compras
            </h2>

        `;

        if (carrito.length === 0) {

            contenido += `

                <div class="carrito-vacio">

                    <p>🛒</p>

                    <p>Tu carrito está vacío.</p>

                    <p>
                        ¡Agrega tus productos favoritos!
                    </p>

                </div>

            `;

        } else {

            contenido += `

                <p class="modal-descripcion">
                    Sede seleccionada:

                    <strong>
                        ${escaparHTML(sedeSeleccionada)}
                    </strong>
                </p>

                <div class="carrito-lista ${animarEntrada ? "animar" : ""}">

            `;

            carrito.forEach((producto, indice) => {

                contenido += `

                    <div class="carrito-item" style="--i: ${indice}">

                        <img
                            src="${escaparHTML(producto.imagen)}"
                            alt="${escaparHTML(producto.nombre)}"
                        >

                        <div class="carrito-item-info">

                            <h4>
                                ${escaparHTML(producto.nombre)}
                            </h4>

                            <p>
                                ${escaparHTML(producto.tipo)}
                            </p>

                            <div class="carrito-item-controles">

                                <button
                                    type="button"
                                    data-carrito-accion="disminuir"
                                    data-id="${escaparHTML(producto.id)}"
                                >
                                    −
                                </button>

                                <span>
                                    ${producto.cantidad}
                                </span>

                                <button
                                    type="button"
                                    data-carrito-accion="aumentar"
                                    data-id="${escaparHTML(producto.id)}"
                                >
                                    +
                                </button>

                                <button
                                    type="button"
                                    class="eliminar-producto"
                                    data-carrito-accion="eliminar"
                                    data-id="${escaparHTML(producto.id)}"
                                    aria-label="Eliminar producto"
                                >
                                    ×
                                </button>

                            </div>

                        </div>

                    </div>

                `;

            });

            contenido += `

                </div>

                <div class="carrito-resumen">

                    <span>Total de unidades</span>

                    <span>
                        ${obtenerTotalCarrito()} / ${MAX_PRODUCTOS}
                    </span>

                </div>

                <button
                    class="boton-principal"
                    type="button"
                    id="continuar-compra"
                >
                    CONTINUAR COMPRA
                </button>

                <button
                    class="boton-vaciar"
                    type="button"
                    id="vaciar-carrito"
                >
                    VACIAR CARRITO
                </button>

            `;

        }

        contenidoModal.innerHTML = contenido;

    }


    // ======================================
    // VACIAR CARRITO
    // ======================================

    function vaciarCarrito() {

        const confirmar = confirm(
            "¿Estás seguro de que deseas vaciar tu carrito?"
        );

        if (!confirmar) {
            return;
        }

        carrito = [];

        sedeSeleccionada = "";

        actualizarContador();

        renderizarCarrito();

    }


    // ======================================
    // DATOS DEL COMPRADOR Y COMPROBANTE
    // ======================================

    function renderizarFormularioPedido() {

        const resumen = carrito.map(producto => `

            <li>
                <span>${escaparHTML(producto.nombre)}</span>
                <span>× ${producto.cantidad}</span>
            </li>

        `).join("");

        contenidoModal.innerHTML = `

            <div class="modal-etiqueta">
                IMAXPERIENCE FOOD
            </div>

            <h2 class="modal-titulo">
                Datos del comprador
            </h2>

            <p class="modal-descripcion">
                Sede: <strong>${escaparHTML(sedeSeleccionada)}</strong>
                <br>
                Te enviaremos tu comprobante con código QR
                al correo que ingreses.
            </p>

            <ul class="pedido-resumen">
                ${resumen}
            </ul>

            <form id="form-pedido" novalidate>

                <label class="modal-campo" for="pedido-nombre">
                    NOMBRE COMPLETO
                </label>

                <input
                    class="modal-select"
                    id="pedido-nombre"
                    name="nombre"
                    type="text"
                    autocomplete="name"
                    maxlength="100"
                    placeholder="Ej. Juan Pérez"
                >

                <label class="modal-campo" for="pedido-correo">
                    CORREO ELECTRÓNICO
                </label>

                <input
                    class="modal-select"
                    id="pedido-correo"
                    name="correo"
                    type="email"
                    autocomplete="email"
                    placeholder="correo@ejemplo.com"
                >

                <label class="modal-campo" for="pedido-telefono">
                    CELULAR
                </label>

                <input
                    class="modal-select"
                    id="pedido-telefono"
                    name="telefono"
                    type="tel"
                    inputmode="numeric"
                    autocomplete="tel"
                    maxlength="9"
                    placeholder="9 dígitos"
                >

                <label class="modal-campo" for="pedido-dni">
                    DNI
                </label>

                <input
                    class="modal-select"
                    id="pedido-dni"
                    name="dni"
                    type="text"
                    inputmode="numeric"
                    maxlength="8"
                    placeholder="8 dígitos"
                >

                <p
                    class="pedido-error"
                    id="pedido-error"
                    role="alert"
                ></p>

                <button
                    class="boton-principal"
                    type="submit"
                    id="enviar-pedido"
                >
                    CONFIRMAR PEDIDO
                </button>

                <button
                    class="boton-vaciar boton-secundario"
                    type="button"
                    id="volver-carrito"
                >
                    VOLVER AL CARRITO
                </button>

            </form>

        `;

    }


    function renderizarConfirmacion(resultado, correo) {

        // Solo se usa el enlace si viene del servidor y es seguro (https).

        const enlace = (
            typeof resultado.vistaPrevia === "string" &&
            resultado.vistaPrevia.startsWith("https://")
        )
            ? resultado.vistaPrevia
            : "";

        contenidoModal.innerHTML = `

            <div class="modal-etiqueta">
                IMAXPERIENCE FOOD
            </div>

            <div class="pedido-exito">

                <div class="pedido-exito-icono">✓</div>

                <h2 class="modal-titulo">
                    ¡Pedido confirmado!
                </h2>

                <p class="modal-descripcion">
                    Enviamos tu comprobante con código QR a
                    <strong>${escaparHTML(correo)}</strong>.
                </p>

                <span class="pedido-codigo">
                    ${escaparHTML(resultado.codigo)}
                </span>

            </div>

            ${enlace ? `

                <a
                    class="boton-principal boton-enlace"
                    href="${escaparHTML(enlace)}"
                    target="_blank"
                    rel="noopener"
                >
                    VER MI COMPROBANTE
                </a>

            ` : ""}

            <button
                class="boton-vaciar boton-secundario"
                type="button"
                id="cerrar-confirmacion"
            >
                CERRAR
            </button>

        `;

    }


    // Los campos de celular y DNI solo aceptan números.

    contenidoModal.addEventListener("input", evento => {

        const campo = evento.target;

        if (campo.name === "telefono" || campo.name === "dni") {

            campo.value = campo.value.replace(/\D/g, "");

        }

        if (campo.classList && campo.classList.contains("error")) {

            campo.classList.remove("error");

        }

    });


    // Enviar el pedido al backend.

    contenidoModal.addEventListener("submit", async evento => {

        if (evento.target.id !== "form-pedido") {
            return;
        }

        evento.preventDefault();

        if (enviandoPedido) {
            return;
        }

        const formulario = evento.target;

        const campos = formulario.elements;

        const errorPedido = formulario.querySelector("#pedido-error");

        const botonEnviar = formulario.querySelector("#enviar-pedido");

        const datos = {
            nombre: campos.nombre.value.trim(),
            correo: campos.correo.value.trim(),
            telefono: campos.telefono.value.trim(),
            dni: campos.dni.value.trim()
        };

        const mostrarError = (mensaje, campo) => {

            errorPedido.textContent = mensaje;

            reiniciarAnimacion(campo, "error");

            campo.focus();

        };

        // Validaciones (el servidor vuelve a validar todo).

        if (datos.nombre.length < 3) {

            mostrarError("Ingresa tu nombre completo.", campos.nombre);

            return;

        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) {

            mostrarError(
                "Ingresa un correo electrónico válido.",
                campos.correo
            );

            return;

        }

        if (!/^[0-9]{9}$/.test(datos.telefono)) {

            mostrarError(
                "El celular debe tener 9 dígitos.",
                campos.telefono
            );

            return;

        }

        if (!/^[0-9]{8}$/.test(datos.dni)) {

            mostrarError("El DNI debe tener 8 dígitos.", campos.dni);

            return;

        }

        enviandoPedido = true;

        botonEnviar.disabled = true;

        botonEnviar.textContent = "ENVIANDO...";

        errorPedido.textContent = "";

        try {

            const respuesta = await fetch(API_URL + "/api/pedidos", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    ...datos,

                    sede: sedeSeleccionada,

                    productos: carrito.map(producto => ({
                        nombre: producto.nombre,
                        tipo: producto.tipo,
                        cantidad: producto.cantidad
                    }))

                })

            });

            const resultado = await respuesta.json().catch(() => ({}));

            if (!respuesta.ok || !resultado.exitoso) {

                throw new Error(
                    resultado.error ||
                    "No se pudo generar tu comprobante."
                );

            }

            // Pedido listo: se vacía el carrito.

            carrito = [];

            sedeSeleccionada = "";

            actualizarContador();

            renderizarConfirmacion(resultado, datos.correo);

        } catch (error) {

            // Un TypeError significa que no hubo conexión con el servidor.

            errorPedido.textContent = (error instanceof TypeError)
                ? "No se pudo conectar con el servidor. " +
                  "Verifica que el backend esté encendido."
                : error.message;

            botonEnviar.disabled = false;

            botonEnviar.textContent = "CONFIRMAR PEDIDO";

        } finally {

            enviandoPedido = false;

        }

    });


    // ======================================
    // EVENTOS DE LOS BOTONES DEL MODAL
    // ======================================

    contenidoModal.addEventListener("click", evento => {

        // Aumentar o disminuir cantidad del producto.

        const botonCantidad = evento.target.closest(
            "[data-accion]"
        );

        if (botonCantidad) {

            const accion = botonCantidad.dataset.accion;

            if (accion === "aumentar") {

                if (obtenerTotalCarrito() < MAX_PRODUCTOS) {
                    cantidadSeleccionada++;
                }

            }

            if (accion === "disminuir") {

                if (cantidadSeleccionada > 1) {
                    cantidadSeleccionada--;
                }

            }

            actualizarControlesProducto();

            reiniciarAnimacion(
                contenidoModal.querySelector(".numero-cantidad"),
                "pop"
            );

            return;

        }


        // Agregar producto.

        if (evento.target.closest("#agregar-carrito")) {

            agregarAlCarrito();

            return;

        }


        // Modificar producto desde el carrito.

        const botonCarritoItem = evento.target.closest(
            "[data-carrito-accion]"
        );

        if (botonCarritoItem) {

            const id = botonCarritoItem.dataset.id;

            const accion = botonCarritoItem.dataset.carritoAccion;

            const item = botonCarritoItem.closest(".carrito-item");

            const producto = obtenerProducto(id);

            // Si el producto se va a quitar, primero sale con animación.

            const seVaAQuitar =
                accion === "eliminar" ||
                (
                    accion === "disminuir" &&
                    producto &&
                    producto.cantidad <= 1
                );

            if (seVaAQuitar && item && !reducirMovimiento) {

                if (item.classList.contains("saliendo")) {
                    return;
                }

                item.classList.add("saliendo");

                setTimeout(() => {
                    modificarCarrito(id, accion);
                }, 280);

                return;

            }

            modificarCarrito(id, accion);

            return;

        }


        // Vaciar carrito.

        if (evento.target.closest("#vaciar-carrito")) {

            vaciarCarrito();

            return;

        }


        // Continuar compra: pedir los datos del comprador.

        if (evento.target.closest("#continuar-compra")) {

            renderizarFormularioPedido();

            return;

        }


        // Volver del formulario al carrito.

        if (evento.target.closest("#volver-carrito")) {

            renderizarCarrito();

            return;

        }


        // Cerrar la confirmación del pedido.

        if (evento.target.closest("#cerrar-confirmacion")) {

            cerrarModal();

        }

    });


    // ======================================
    // ABRIR CARRITO
    // ======================================

    botonCarrito.addEventListener("click", () => {

        renderizarCarrito(true);

        abrirModal();

    });


    // ======================================
    // ACTIVAR TARJETAS DE PRODUCTOS
    // ======================================

    const tarjetas = document.querySelectorAll(".producto");

    tarjetas.forEach((tarjeta, indice) => {

        tarjeta.dataset.productoId = `producto-${indice}`;

        tarjeta.style.cursor = "pointer";

        tarjeta.setAttribute("tabindex", "0");

        tarjeta.setAttribute("role", "button");

        tarjeta.setAttribute(
            "aria-label",
            "Seleccionar " +
            tarjeta.querySelector(".producto-info h3").textContent.trim()
        );

        tarjeta.addEventListener("click", evento => {

            if (evento.target.closest("a, button, select")) {
                return;
            }

            abrirProducto(tarjeta);

        });

        tarjeta.addEventListener("keydown", evento => {

            if (evento.key === "Enter" || evento.key === " ") {

                evento.preventDefault();

                abrirProducto(tarjeta);

            }

        });

    });


    // ======================================
    // APARICIÓN DE TARJETAS AL HACER SCROLL
    // ======================================

    if (!reducirMovimiento && "IntersectionObserver" in window) {

        const observador = new IntersectionObserver(entradas => {

            entradas.forEach(entrada => {

                if (!entrada.isIntersecting) {
                    return;
                }

                const tarjeta = entrada.target;

                tarjeta.classList.remove("pre-reveal");

                tarjeta.classList.add("visible");

                observador.unobserve(tarjeta);

            });

        }, { threshold: 0.15 });

        tarjetas.forEach(tarjeta => {

            // Retraso escalonado según la posición dentro de la fila.

            const hermanas = Array.from(
                tarjeta.parentElement.children
            );

            const posicion = hermanas.indexOf(tarjeta) % 4;

            tarjeta.style.setProperty(
                "--retraso",
                (posicion * 0.1) + "s"
            );

            tarjeta.classList.add("pre-reveal");

            observador.observe(tarjeta);

        });

    }


    // ======================================
    // INICIALIZACIÓN
    // ======================================

    actualizarContador();

    console.log(
        "IMAXperience: módulo de productos iniciado correctamente."
    );

});