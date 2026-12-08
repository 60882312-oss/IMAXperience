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

        contadorCarrito.textContent = obtenerTotalCarrito();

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

            alert(
                "Por favor, selecciona una sede antes de continuar."
            );

            return;

        }

        const total = obtenerTotalCarrito();

        if (total + cantidadSeleccionada > MAX_PRODUCTOS) {

            alert(
                "Solo puedes comprar un máximo de 10 unidades."
            );

            return;

        }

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

        alert("¡Producto agregado al carrito correctamente!");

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

                alert(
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

    function renderizarCarrito() {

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

                <div class="carrito-lista">

            `;

            carrito.forEach(producto => {

                contenido += `

                    <div class="carrito-item">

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

            modificarCarrito(id, accion);

            return;

        }


        // Vaciar carrito.

        if (evento.target.closest("#vaciar-carrito")) {

            vaciarCarrito();

            return;

        }


        // Continuar compra.

        if (evento.target.closest("#continuar-compra")) {

            alert(
                "¡Tu pedido está listo para continuar!\n\n" +
                "Sede: " + sedeSeleccionada + "\n" +
                "Productos: " + obtenerTotalCarrito() + "\n\n" +
                "En el siguiente paso implementaremos " +
                "los datos del cliente y el código QR."
            );

        }

    });


    // ======================================
    // ABRIR CARRITO
    // ======================================

    botonCarrito.addEventListener("click", () => {

        renderizarCarrito();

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
    // INICIALIZACIÓN
    // ======================================

    actualizarContador();

    console.log(
        "IMAXperience: módulo de productos iniciado correctamente."
    );

});