// =======================
// ESTADO GLOBAL
// =======================
let carrito = [];
let total = 0;

// =======================
// FONDOS DINÁMICOS
// =======================
const backgrounds = [
    "img/bar1.jpg",
    "img/bar2.jpg",
    "img/bar3.jpg",
    "img/bar4.jpg"
];

let bgIndex = 0;

function changeBackground() {

    let loginVisible = document.getElementById("loginSection").style.display !== "none";

    if(loginVisible){
        return; // 🔥 NO borres el fondo
}

    document.body.style.backgroundImage = `
        linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.4)),
        url('${backgrounds[bgIndex]}')
    `;

    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
    document.body.style.backgroundRepeat = "no-repeat";

    bgIndex = (bgIndex + 1) % backgrounds.length;
}

// =======================
// INICIO
// =======================
window.onload = () => {

    let userData = localStorage.getItem("user");

    if(userData){

        // 🔥 YA LOGUEADO
        document.getElementById("landingSection").style.display = "none";
        document.getElementById("loginSection").style.display = "none";
        document.getElementById("appSection").style.display = "block";

        let user = JSON.parse(userData);

        let welcome = document.getElementById("welcomeUser");
        if(welcome){
            welcome.innerText = `👤 Bienvenido, ${user.name}`;
        }

        let music = document.getElementById("bgMusic");
        if(music){
            music.volume = 0.4;
            music.play().catch(() => {});
        }

        changeBackground();
        setInterval(changeBackground, 4000);

        show("home");
        initInputs();

    } else {

       // 🔥 MOSTRAR LANDING CORRECTAMENTE
    document.getElementById("landingSection").style.display = "flex";
    document.getElementById("loginSection").style.display = "none";

    changeBackground();
    setInterval(changeBackground, 4000);
    }
};

function irLogin(){
    document.getElementById("landingSection").style.display = "none";
    document.getElementById("loginSection").style.display = "flex";
}

function volverInicio(){

    changeBackground(); // 🔥 primero carga fondo

    document.getElementById("loginSection").style.display = "none";
    document.getElementById("landingSection").style.display = "flex";
}

// 🔥 AUTOCOMPLETAR NOMBRE EN RESERVA
function cargarNombreReserva() {
    let userData = localStorage.getItem("user");

    if(userData){
        let user = JSON.parse(userData);

        // ⚠️ Ajusta "name" si tu propiedad se llama diferente
        document.getElementById("resName").value = user.name || "";
    }
}

// =======================
// LOGIN
// =======================
function login() {

    let name = document.getElementById("user");
    let email = document.getElementById("email");
    let phone = document.getElementById("cellPhone");

    // 🔥 LIMPIAR ESPACIOS
    let nombre = name.value.trim();
    let correo = email.value.trim();
    let telefono = phone.value.trim();

    // 🔥 VALIDAR VACÍOS
    if(!nombre || !correo || !telefono){
        alert("Completa todos los campos");
        return;
    }

    // 🔥 VALIDAR NOMBRE + APELLIDO
    let nombreValido = /^[A-Za-zÁÉÍÓÚáéíóúÑñ]+\s+[A-Za-zÁÉÍÓÚáéíóúÑñ]+/;
    if(!nombreValido.test(nombre)){
        alert("⚠️ Ingresa nombre y apellido");
        return;
    }

    // 🔥 VALIDAR EMAIL
    let emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!emailValido.test(correo)){
        alert("⚠️ Ingresa un correo válido");
        return;
    }

    // 🔥 VALIDAR TELÉFONO (10 dígitos)
    let telefonoValido = /^\d{10}$/;
    if(!telefonoValido.test(telefono)){
        alert("⚠️ El número debe tener 10 dígitos");
        return;
    }

    // 🔥 GUARDAR
    localStorage.setItem("user", JSON.stringify({
        name: nombre,
        email: correo,
        phone: telefono
    }));

    alert("✅ Registro exitoso");

    location.reload();
}

// =======================
// NAVEGACIÓN
// =======================
function show(view){

    document.querySelectorAll(".view").forEach(v => v.style.display="none");

    let section = document.getElementById(view);
    if(section){
        section.style.display = "block";
    }

    // 🔥 AQUI LA MAGIA
    if(view === "reservar"){
        cargarNombreReserva();
    }

    let carritoBox = document.getElementById("carrito");
    let pagos = document.querySelector(".payment-section");

    if(view === "menu" || view === "bebidas" || view === "sinAlcohol" || view === "snacks"){
        carritoBox.style.display = "block";
        pagos.style.display = "block";
    } else {
        carritoBox.style.display = "none";
        pagos.style.display = "none";
    }

    if(view === "eventos"){
        generarEventos();
    }
}

function openMenu(){ show("menu"); }
function goHome(){ show("home"); }

function logout(){
    localStorage.clear();
    location.reload();
}

function irAReservar(){
    document.getElementById("reservar").style.display = "block";
    cargarNombreReserva();
    limitarFechaMinima(); // 🔥 AQUI
    renderMesas(); // 🔥 por si no estaba
}

function cargarNombreReserva() {
    let userData = localStorage.getItem("user");

    if(userData){
        let user = JSON.parse(userData);

        let input = document.getElementById("resName");

        if(input){
            input.value = user.name || "";
            input.readOnly = true; // 🔥 bloquea edición (opcional)
        }
    }
}

// =======================
// RESERVAS PRO
// =======================

let mesaSeleccionada = null;

const mesasInterior = [1,2,3,4,5,6,7,8,9,10];
const mesasTerraza = [11,12,13,14,15];

// =======================
// SELECCIONAR MESA
// =======================
function seleccionarMesa(elemento){

    if(elemento.classList.contains("ocupada")){
        alert("⚠️ Mesa ocupada");
        return;
    }

    document.querySelectorAll(".mesa").forEach(m => {
        m.classList.remove("seleccionada");
    });

    elemento.classList.add("seleccionada");
    mesaSeleccionada = elemento.innerText;
}

// =======================
// RENDER MESAS POR ZONA
// =======================
function renderMesas(){

    let zona = document.getElementById("resZona").value;
    let container = document.getElementById("mesasContainer");

    if(!container) return;

    container.innerHTML = "";

    let mesas = zona === "Interior" ? mesasInterior : mesasTerraza;

    mesas.forEach(num => {

        let div = document.createElement("div");
        div.classList.add("mesa");
        div.innerText = num;

        div.onclick = () => seleccionarMesa(div);

        container.appendChild(div);
    });

    pintarMesas();
}

// =======================
// GUARDAR RESERVA
// =======================
function guardarReserva(){

    let nombre = document.getElementById("resName").value;
    let fecha = document.getElementById("resDate").value;
    let hora = document.getElementById("resTime").value;
    let personas = document.getElementById("resPeople").value;
    let zona = document.getElementById("resZona").value;

    if(!nombre || !fecha || !hora || !personas || !mesaSeleccionada){
        alert("Completa todos los campos");
        return;
    }
    if(hora === "Sin horarios disponibles"){
    alert("⚠️ No hay horarios disponibles");
    return;
    }

    let reservas = JSON.parse(localStorage.getItem("reservas")) || [];

    // 🔥 VALIDAR DOBLE RESERVA
    let ocupada = reservas.find(r => 
        r.fecha === fecha &&
        r.hora === hora &&
        r.mesa === mesaSeleccionada
    );

    if(ocupada){
        alert("⚠️ Esta mesa ya está reservada en ese horario");
        return;
    }

    if(!esFechaValida(fecha)){
    alert("⚠️ No puedes reservar en fechas pasadas");
    return;
}

    let nuevaReserva = {
        nombre,
        fecha,
        hora,
        personas,
        zona,
        mesa: mesaSeleccionada
    };

    reservas.push(nuevaReserva);

    localStorage.setItem("reservas", JSON.stringify(reservas));

    mostrarResumen(nuevaReserva);
    pintarMesas();

    enviarConfirmacion(nuevaReserva); // 🔥 al final
}

function esFechaValida(fechaSeleccionada){

    let hoy = new Date();
    hoy.setHours(0,0,0,0);

    let fecha = new Date(fechaSeleccionada);

    return fecha >= hoy;
}

function generarHorarios(){

    let select = document.getElementById("resTime");
    let fecha = document.getElementById("resDate").value;

    if(!select) return;

    select.innerHTML = "";

    let hoy = new Date();
    let esHoy = fecha === hoy.toISOString().split("T")[0];

    for(let h = 18; h <= 23; h++){

        let horaTexto = `${h.toString().padStart(2,"0")}:00`;

        // 🔥 VALIDAR SI YA PASÓ
        if(esHoy && h <= hoy.getHours()){
            continue; // NO mostrar
        }

        let option = document.createElement("option");
        option.value = horaTexto;
        option.textContent = horaTexto;

        select.appendChild(option);
    }

    // 🔥 Si no hay horarios disponibles
    if(select.innerHTML === ""){
        let option = document.createElement("option");
        option.textContent = "Sin horarios disponibles";
        option.disabled = true;
        select.appendChild(option);
    }
}

function renderMesas(){

    let zona = document.getElementById("resZona").value;
    let container = document.getElementById("mesasContainer");

    container.innerHTML = "";

    let mesas = zona === "Interior" ? mesasInterior : mesasTerraza;

    mesas.forEach(num => {

        let div = document.createElement("div");
        div.classList.add("mesa");
        div.innerText = num;

        div.onclick = () => seleccionarMesa(div);

        container.appendChild(div);
    });

    // 🔥 🔥 🔥 ESTO ES LO QUE TE FALTA
    setTimeout(() => {
        pintarMesas();
    }, 50);
}

// =======================
// PINTAR MESAS OCUPADAS
// =======================
function pintarMesas(){

    let fecha = document.getElementById("resDate").value;
    let hora = document.getElementById("resTime").value;
    let zona = document.getElementById("resZona").value;

    let reservas = JSON.parse(localStorage.getItem("reservas")) || [];

    document.querySelectorAll("#mesasContainer .mesa").forEach(mesa => {

        let num = mesa.innerText.trim();

        mesa.classList.remove("ocupada");

        let ocupada = reservas.find(r =>
            r.fecha === fecha &&
            r.hora === hora &&
            r.zona === zona &&   // 🔥 CLAVE
            String(r.mesa) === String(num) // 🔥 evita errores de tipo
        );

        if(ocupada){
            mesa.classList.add("ocupada");
        }
    });
}

// =======================
// EVENTOS (SEGUROS)
// =======================
function initReservas(){

    let fecha = document.getElementById("resDate");
    let hora = document.getElementById("resTime");
    let zona = document.getElementById("resZona");

    if(fecha){
    fecha.addEventListener("change", () => {
        generarHorarios();
        pintarMesas();
    });
}

    if(hora) hora.addEventListener("change", pintarMesas);

    if(zona){
        zona.addEventListener("change", () => {
            mesaSeleccionada = null;
            renderMesas();
        });
    }
}

// =======================
// RESUMEN
// =======================
function mostrarResumen(reserva){

    let resumen = document.getElementById("resumenReserva");

    resumen.innerHTML = `
        👤 ${reserva.nombre}<br>
        📅 ${reserva.fecha}<br>
        ⏰ ${reserva.hora}<br>
        👥 ${reserva.personas} personas<br>
        📍 ${reserva.zona}<br>
        🍽️ Mesa ${reserva.mesa}
    `;

    document.getElementById("modalReserva").style.display = "flex";
    // 🔥 después de 2 segundos mostrar decisión
setTimeout(() => {
    document.getElementById("modalReserva").style.display = "none";
    document.getElementById("modalDecision").style.display = "flex";
}, 3000);
}

function cerrarModal(){
    document.getElementById("modalReserva").style.display = "none";
}


function irAOrdenar(){
    document.getElementById("modalDecision").style.display = "none";
    show("menu");
}

function esperarLlegada(){
    document.getElementById("modalDecision").style.display = "none";
    alert("👍 Te esperamos en el bar");
}


// =======================
// CONFIRMACIÓN (SIMULADA)
// =======================
function enviarConfirmacion(reserva){

    let user = JSON.parse(localStorage.getItem("user"));

    let mensaje = `
Reserva confirmada 🍽️
Mesa: ${reserva.mesa}
Zona: ${reserva.zona}
Fecha: ${reserva.fecha}
Hora: ${reserva.hora}
`;

    console.log("📲 SMS enviado a:", user?.phone);
    console.log(mensaje);

    alert("📲 Confirmación enviada a " + (user?.phone || "tu número"));
}

// =======================
// INICIALIZACIÓN
// =======================
window.addEventListener("DOMContentLoaded", () => {
    initReservas();

    // 🔥 AGREGADO
    limitarFechaMinima();
    generarHorarios();
    renderMesas();
});

function limitarFechaMinima() {
    let inputFecha = document.getElementById("resDate");

    let hoy = new Date();

    let yyyy = hoy.getFullYear();
    let mm = String(hoy.getMonth() + 1).padStart(2, '0');
    let dd = String(hoy.getDate()).padStart(2, '0');

    let fechaMin = `${yyyy}-${mm}-${dd}`;

    inputFecha.setAttribute("min", fechaMin);
}

// =======================
// CARRITO (MEJORADO)
// =======================

// AGREGAR
function agregarAlCarrito(nombre, precio, boton){

    let contenedor = boton.parentElement;
    let cantidad = parseInt(contenedor.querySelector(".cantidad").value);

    let producto = carrito.find(p => p.nombre === nombre);

    if(producto){
        producto.cantidad += cantidad;
        producto.subtotal = producto.cantidad * precio;
    } else {
        carrito.push({
            id: Date.now(),
            nombre,
            cantidad,
            precio,
            subtotal: precio * cantidad
        });
    }

    total += precio * cantidad;
    actualizarCarrito();
}

// ❌ ELIMINAR COMPLETO DESDE CARRITO
function eliminarDelCarrito(id){

    let producto = carrito.find(p => p.id === id);

    if(!producto) return;

    total -= producto.subtotal;

    carrito = carrito.filter(p => p.id !== id);

    actualizarCarrito();
}

// ➖ RESTAR DESDE BOTÓN DEL PRODUCTO
function quitarProducto(nombre, precio){

    let producto = carrito.find(p => p.nombre === nombre);

    if(!producto) return;

    producto.cantidad--;

    total -= precio;

    if(producto.cantidad <= 0){
        carrito = carrito.filter(p => p.nombre !== nombre);
    } else {
        producto.subtotal = producto.cantidad * precio;
    }

    actualizarCarrito();
}

// ACTUALIZAR CARRITO
function actualizarCarrito(){

    let lista = document.getElementById("listaCarrito");
    let totalHTML = document.getElementById("totalCarrito");

    lista.innerHTML = "";

    carrito.forEach(p => {

        let li = document.createElement("li");

        li.innerHTML = `
            ${p.nombre} x${p.cantidad} = $${p.subtotal}
            <button onclick="eliminarDelCarrito(${p.id})">❌</button>
        `;

        lista.appendChild(li);
    });

    totalHTML.innerText = total.toFixed(2);
}

// =======================
// DESCUENTOS
// =======================
const descuentos = {
    "ALUMNO15": 0.15,
    "PROFES25": 0.25,
    "VIP50": 0.50
};

let descuentoAplicado = false;

function applyDiscount(){

    let codigo = document.getElementById("discount").value.trim().toUpperCase();

    if(descuentoAplicado){
        alert("Ya aplicaste un descuento");
        return;
    }

    if(descuentos[codigo]){
        let desc = descuentos[codigo];
        total = total - (total * desc);
        descuentoAplicado = true;

        actualizarCarrito();
    } else {
        alert("Código inválido");
    }
}

// =======================
// EVENTOS
// =======================

let fechaEventoSeleccionado = null;

const eventosData = [
    { tipo: "🔥 Viernes DJ", artista: "DJ Neon Vibe", desc: "Electrónica & House" },
    { tipo: "🔥 Viernes DJ", artista: "DJ Dark Pulse", desc: "Techno Night" },
    { tipo: "🔥 Viernes DJ", artista: "DJ Nova Beats", desc: "Mix Urbano" },

    { tipo: "🎶 Sábado en vivo", artista: "The Midnight Band", desc: "Rock en vivo" },
    { tipo: "🎶 Sábado en vivo", artista: "Luna & Soul", desc: "Jazz & Blues" },
    { tipo: "🎶 Sábado en vivo", artista: "Crimson Groove", desc: "Funk Night" },

    { tipo: "🍸 Noche temática", artista: "Retro 80s Party", desc: "Clásicos + Dress Code" },
    { tipo: "🔥 DJ Invitado", artista: "DJ Eclipse", desc: "Set exclusivo" }
];

function generarEventos(){

    let contenedor = document.getElementById("listaEventos");
    contenedor.innerHTML = "";

    let hoy = new Date();
    hoy.setHours(0,0,0,0);

    let año = hoy.getFullYear();
    let mes = hoy.getMonth();
    
    let nombresDias = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];

    for(let dia = 1; dia <= 31; dia++){

        let fecha = new Date(año, mes, dia);

        if(fecha.getMonth() !== mes) break;

        let diaSemana = fecha.getDay();

        if(diaSemana === 5 || diaSemana === 6){

            let eventoRandom = eventosData[Math.floor(Math.random() * eventosData.length)];

            let evento = document.createElement("div");
            evento.classList.add("evento-card");

            let yyyy = fecha.getFullYear();
            let mm = String(fecha.getMonth() + 1).padStart(2, '0');
            let dd = String(fecha.getDate()).padStart(2, '0');
            let fechaFormateada = `${yyyy}-${mm}-${dd}`;

            evento.innerHTML = `
                <h3>${eventoRandom.tipo}</h3>
                <h2>${eventoRandom.artista}</h2>
                <p>${nombresDias[diaSemana]} ${dia}</p>
                <span>${eventoRandom.desc}</span>
                <span>Entrada libre 🍸</span>
            `;

            // 🔥 VALIDAR SI YA PASÓ
            if(fecha < hoy){
                evento.classList.add("evento-pasado");
            } else {
                evento.addEventListener("click", () => {
                    abrirEventoModal(fecha, eventoRandom);
                });
            }

            contenedor.appendChild(evento);
        }
    }
}

function abrirEventoModal(fecha, evento){

    console.log("CLICK OK"); // 🔥 DEBUG

    let yyyy = fecha.getFullYear();
    let mm = String(fecha.getMonth() + 1).padStart(2, '0');
    let dd = String(fecha.getDate()).padStart(2, '0');

    fechaEventoSeleccionado = `${yyyy}-${mm}-${dd}`;

    document.getElementById("eventoInfo").innerHTML = `
        ${evento.tipo}<br>
        <strong>${evento.artista}</strong><br>
        📅 ${fechaEventoSeleccionado}
    `;

    document.getElementById("modalEvento").style.display = "flex";
}

function cerrarModalEvento(){
    document.getElementById("modalEvento").style.display = "none";
}

function confirmarReservaEvento(){

    cerrarModalEvento();

    show("reservar");

    setTimeout(() => {

        let inputFecha = document.getElementById("resDate");

        inputFecha.value = fechaEventoSeleccionado;
        inputFecha.setAttribute("readonly", true); // 🔥 BLOQUEADA

        generarHorarios();
        renderMesas();

    }, 300);
}

// =======================
// PAGOS
// =======================
function abrirBanco(){

    if(total <= 0){
        alert("⚠️ Tu carrito está vacío");
        return;
    }

    document.getElementById("totalPago").innerText = "$" + total.toFixed(2) + " MXN";
    document.getElementById("appBanco").style.display = "flex";
}

// =======================
// MERCADO PAGO
// =======================
function pagarMercado(){
    window.open("https://www.mercadopago.com.mx/", "_blank");
}

// =======================
// PAGO EN EFECTIVO
// =======================
function pagoEfectivo(){

    if(total <= 0){
        alert("⚠️ Tu carrito está vacío");
        return;
    }

    // abrir pantalla de pago en bar
    generarCodigoBarra();

    document.getElementById("modalBarPago").style.display = "flex";
}

function generarCodigoBarra(){

    let codigo = "BAR" + Date.now(); // único y limpio

    document.getElementById("barcodeText").innerText = codigo;
    document.getElementById("barcodeTotal").innerText = "$" + total.toFixed(2);

    // 🔥 BARCODE REAL
    JsBarcode("#barcodeCanvas", codigo, {
        format: "CODE128",
        lineColor: "#111",
        width: 2,
        height: 80,
        displayValue: false,
        background: "transparent"
    });
}

function cerrarBarPago(){
    document.getElementById("modalBarPago").style.display = "none";
}

// =======================
// INPUTS (SEGURIDAD)
// =======================
function initInputs(){

    const numeroInput = document.getElementById("numeroTarjeta");
    const fechaInput = document.getElementById("fecha");
    const cvvInput = document.getElementById("cvv");
    const tipoTarjeta = document.getElementById("tipoTarjeta");

    if(!numeroInput || !fechaInput || !cvvInput) return;

    numeroInput.addEventListener("input", (e) => {

        let valor = e.target.value.replace(/\D/g, "").substring(0,16);
        e.target.value = valor.replace(/(.{4})/g, "$1 ").trim();

        detectarTipo(valor);
    });

    function detectarTipo(numero){

        let tipo = "❓ Desconocida";

        if(/^4/.test(numero)) tipo = "💙 Visa";
        else if(/^(5[1-5])/.test(numero)) tipo = "🧡 MasterCard";
        else if(/^3[47]/.test(numero)) tipo = "💛 Amex";
        else if(/^6/.test(numero)) tipo = "💚 Discover";

        if(tipoTarjeta){
            tipoTarjeta.textContent = "💳 Tipo: " + tipo;
        }
    }

    fechaInput.addEventListener("input", (e) => {
        let v = e.target.value.replace(/\D/g,"").substring(0,4);
        if(v.length >= 3){
            v = v.replace(/(\d{2})(\d{1,2})/,"$1/$2");
        }
        e.target.value = v;
    });

    cvvInput.addEventListener("input", (e) => {
        e.target.value = e.target.value.replace(/\D/g,"").substring(0,3);
    });
}

function validarFechaTarjeta(fecha) {
    // formato esperado: MM/AA
    const [mes, año] = fecha.split("/");

    if (!mes || !año) return false;

    const mesNum = parseInt(mes);
    const añoNum = parseInt("20" + año); // 25 → 2025

    if (mesNum < 1 || mesNum > 12) return false;

    const ahora = new Date();
    const añoActual = ahora.getFullYear();
    const mesActual = ahora.getMonth() + 1;

    // comparar
    if (añoNum < añoActual) return false;
    if (añoNum === añoActual && mesNum < mesActual) return false;

    return true;
}

// =======================
// CANCELAR PAGO (REGRESAR)
// =======================
function cancelarPago(){

    // cerrar ventana de pago
    document.getElementById("appBanco").style.display = "none";

    // limpiar loader si está activo
    let loader = document.getElementById("loaderBanco");
    if(loader) loader.style.display = "none";

    let resultado = document.getElementById("resultadoPago");
    if(resultado) resultado.innerHTML = "";

    // regresar al menú anterior (carrito o menú principal)
    show("menu"); // o "home" si prefieres

}

// =======================
// PAGO / TICKET / FINAL
// =======================
function procesarPago() {

    const fecha = document.getElementById("fecha").value;
    const resultado = document.getElementById("resultadoPago");
    const loader = document.getElementById("loaderBanco");

    if (!validarFechaTarjeta(fecha)) {
        resultado.innerHTML = "❌ Tarjeta vencida o fecha inválida";
        resultado.style.color = "red";
        return;
    }

    // 🔥 Mostrar loader
    loader.style.display = "block";
    resultado.innerHTML = "";

    setTimeout(() => {

        loader.style.display = "none";

        resultado.innerHTML = "✅ Pago aprobado";
        resultado.style.color = "lime";

        // 🔥 CERRAR BANCO
        document.getElementById("appBanco").style.display = "none";

        // 🔥 MOSTRAR TICKET + QR
        mostrarTicket();

    }, 1500);
}

    //Crear el ticket//

function mostrarTicket(){

    let detalle = document.getElementById("ticketDetalle");
    let totalHTML = document.getElementById("ticketTotal");
    let clienteHTML = document.getElementById("ticketCliente");
    let canvas = document.getElementById("qrCanvas");
    let reserva = JSON.parse(localStorage.getItem("reservaActiva"));
    let user = JSON.parse(localStorage.getItem("user"));

    // CLIENTE
    if(user){
        clienteHTML.innerHTML = `
            👤 ${user.name}<br>
            📞 ${user.phone}<br>
            ✉️ ${user.email}
        `;
    }
// 🔥 AGREGAR RESERVA AL TICKET
    if(reserva){
    clienteHTML.innerHTML += `
        <br><br>🍽️ <strong>Mesa ${reserva.mesa}</strong>
        <br>📍 ${reserva.zona}
        <br>📅 ${reserva.fecha} - ${reserva.hora}
    `;
    }
    detalle.innerHTML = "";

    carrito.forEach(p => {

        let item = document.createElement("p");

        item.innerHTML = `
            <span>${p.nombre} x${p.cantidad}</span>
            <span>$${p.subtotal}</span>
        `;

        detalle.appendChild(item);
    });

    totalHTML.textContent = "Total: $" + total.toFixed(2);

    // 🔥 GENERAR QR
    let dataQR = JSON.stringify({
        cliente: user?.name,
        total: total,
        fecha: new Date().toLocaleString()
    });

    QRCode.toCanvas(canvas, dataQR, { width: 150 });

    document.getElementById("ticketModal").style.display = "flex";
}

// =======================
// FINALIZAR COMPRA
// =======================
function cerrarTicket(){

    // cerrar ticket
    document.getElementById("ticketModal").style.display = "none";

    // limpiar carrito
    carrito = [];
    total = 0;

    let lista = document.getElementById("listaCarrito");
    let totalHTML = document.getElementById("totalCarrito");

    if(lista) lista.innerHTML = "";
    if(totalHTML) totalHTML.innerText = "0";

    // limpiar QR
    let canvas = document.getElementById("qrCanvas");
    if(canvas){
        let ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    // regresar al inicio
    show("home");
}

