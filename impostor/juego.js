/* ============================================================
   El Impostor · lógica del juego
   Sin dependencias. Funciona abriendo index.html directamente.
   ============================================================ */
(function () {
  "use strict";

  var MIN_JUGADORES = 3;
  var MAX_JUGADORES = 8;
  var MAX_NOMBRE = 12;

  // ------------------------------------------------------------
  // Datos: lista plana de sorteos (categoría + palabra)
  // ------------------------------------------------------------
  var DATOS = window.IMPOSTOR_DATOS || { categorias: [] };
  var TODAS = [];
  (function () {
    for (var i = 0; i < DATOS.categorias.length; i++) {
      var categoria = DATOS.categorias[i];
      for (var j = 0; j < categoria.palabras.length; j++) {
        TODAS.push({ categoria: categoria.nombre, palabra: categoria.palabras[j] });
      }
    }
  })();

  // ------------------------------------------------------------
  // Referencias al DOM
  // ------------------------------------------------------------
  var ui = {};

  function cachearUI() {
    var ids = [
      "app",
      "pantalla-menu", "pantalla-relevo", "pantalla-carta", "pantalla-pistas", "pantalla-votacion", "pantalla-resultado",
      "grupo-jugadores", "btn-jugar",
      "relevo-nombre", "btn-listo", "btn-salir-relevo",
      "carta-paso", "carta", "carta-icono", "carta-categoria", "carta-para", "carta-etiqueta", "carta-palabra", "carta-texto", "btn-ocultar",
      "orden-pistas", "btn-salir-pistas", "btn-votar",
      "opciones-voto", "btn-salir-votacion", "btn-expulsar",
      "fin-icono", "fin-titulo", "fin-subtitulo", "fin-categoria", "fin-palabra", "btn-otra", "btn-cambiar"
    ];
    for (var i = 0; i < ids.length; i++) {
      var clave = ids[i].replace(/-([a-z])/g, function (m, letra) { return letra.toUpperCase(); });
      ui[clave] = document.getElementById(ids[i]);
    }

    ui.camposNombre = [];
    ui.entradasNombre = [];
    for (var n = 1; n <= MAX_JUGADORES; n++) {
      ui.camposNombre.push(document.getElementById("campo-nombre-" + n));
      ui.entradasNombre.push(document.getElementById("nombre-" + n));
    }

    ui.pantallas = {
      menu: ui.pantallaMenu,
      relevo: ui.pantallaRelevo,
      carta: ui.pantallaCarta,
      pistas: ui.pantallaPistas,
      votacion: ui.pantallaVotacion,
      resultado: ui.pantallaResultado
    };
  }

  var CLASES_BASE = {
    menu: "pantalla menu",
    relevo: "pantalla relevo",
    carta: "pantalla carta-pantalla",
    pistas: "pantalla",
    votacion: "pantalla",
    resultado: "pantalla"
  };

  // ------------------------------------------------------------
  // Estado
  // ------------------------------------------------------------
  var config = { jugadores: 4 };
  var estado = null;
  var ultimaPalabra = "";

  function enfocar(elemento) {
    try { elemento.focus(); } catch (e) { /* sin foco */ }
  }

  function mostrarPantalla(nombre) {
    for (var clave in ui.pantallas) {
      if (Object.prototype.hasOwnProperty.call(ui.pantallas, clave)) {
        ui.pantallas[clave].className = CLASES_BASE[clave] + (clave === nombre ? "" : " oculto");
      }
    }
    try { window.scrollTo(0, 0); } catch (e) { /* da igual */ }
  }

  // ------------------------------------------------------------
  // Sorteo y reparto de cartas
  // ------------------------------------------------------------
  function elegirSorteo() {
    if (!TODAS.length) return { categoria: "General", palabra: "Palabra" };
    var elegida = TODAS[Math.floor(Math.random() * TODAS.length)];
    var intentos = 0;
    while (TODAS.length > 1 && elegida.palabra === ultimaPalabra && intentos < 12) {
      elegida = TODAS[Math.floor(Math.random() * TODAS.length)];
      intentos++;
    }
    ultimaPalabra = elegida.palabra;
    return elegida;
  }

  function iniciarPartida(nombres) {
    var sorteo = elegirSorteo();
    estado = {
      jugadores: nombres.slice(),
      impostor: Math.floor(Math.random() * nombres.length),
      categoria: sorteo.categoria,
      palabra: sorteo.palabra,
      indice: 0,
      seleccion: -1,
      ganador: null
    };
    limpiarCarta();
    mostrarRelevo();
  }

  function limpiarCarta() {
    ui.carta.className = "carta";
    ui.cartaIcono.textContent = "";
    ui.cartaCategoria.textContent = "";
    ui.cartaPara.textContent = "";
    ui.cartaEtiqueta.textContent = "";
    ui.cartaPalabra.textContent = "";
    ui.cartaTexto.textContent = "";
    ui.cartaPaso.textContent = "";
    ui.btnOcultar.textContent = "Ocultar y pasar";
  }

  function mostrarRelevo() {
    ui.relevoNombre.textContent = estado.jugadores[estado.indice];
    mostrarPantalla("relevo");
    enfocar(ui.btnListo);
  }

  function alPulsarListo() {
    if (!estado) return;
    mostrarCarta();
  }

  function mostrarCarta() {
    var total = estado.jugadores.length;
    var nombre = estado.jugadores[estado.indice];
    var esImpostor = estado.indice === estado.impostor;

    ui.cartaPaso.textContent = "Jugador " + (estado.indice + 1) + " de " + total;
    ui.cartaCategoria.textContent = estado.categoria;
    ui.cartaPara.textContent = "Para " + nombre;

    if (esImpostor) {
      ui.carta.className = "carta carta--impostor";
      ui.cartaIcono.textContent = "🕵️";
      ui.cartaEtiqueta.textContent = "Tu papel";
      ui.cartaPalabra.textContent = "¡Eres el impostor!";
      ui.cartaTexto.textContent = "No sabes cuál es la palabra secreta. Escucha las pistas, improvisa y que no te descubran.";
    } else {
      ui.carta.className = "carta carta--tripulante";
      ui.cartaIcono.textContent = "🤫";
      ui.cartaEtiqueta.textContent = "Tu palabra secreta";
      ui.cartaPalabra.textContent = estado.palabra;
      ui.cartaTexto.textContent = "No la digas en voz alta. Piensa una buena pista y disimula.";
    }

    ui.btnOcultar.textContent = (estado.indice === total - 1) ? "Ocultar y empezar" : "Ocultar y pasar";
    mostrarPantalla("carta");
    enfocar(ui.btnOcultar);
  }

  function alPulsarOcultar() {
    if (!estado) return;
    limpiarCarta();
    if (estado.indice + 1 < estado.jugadores.length) {
      estado.indice++;
      mostrarRelevo();
    } else {
      mostrarPistas();
    }
  }

  // ------------------------------------------------------------
  // Pistas
  // ------------------------------------------------------------
  function vaciar(elemento) {
    while (elemento.firstChild) elemento.removeChild(elemento.firstChild);
  }

  function mostrarPistas() {
    vaciar(ui.ordenPistas);
    for (var i = 0; i < estado.jugadores.length; i++) {
      var fila = document.createElement("li");
      var numero = document.createElement("span");
      numero.className = "numero-pista";
      numero.textContent = String(i + 1);
      var nombre = document.createElement("span");
      nombre.className = "nombre-pista";
      nombre.textContent = estado.jugadores[i];
      fila.appendChild(numero);
      fila.appendChild(nombre);
      if (i === 0) {
        var empieza = document.createElement("span");
        empieza.className = "empieza-pista";
        empieza.textContent = "Empieza";
        fila.appendChild(empieza);
      }
      ui.ordenPistas.appendChild(fila);
    }
    mostrarPantalla("pistas");
    enfocar(ui.btnVotar);
  }

  // ------------------------------------------------------------
  // Votación y resultado
  // ------------------------------------------------------------
  function mostrarVotacion() {
    if (!estado) return;
    estado.seleccion = -1;
    vaciar(ui.opcionesVoto);

    for (var i = 0; i < estado.jugadores.length; i++) {
      (function (indice) {
        var boton = document.createElement("button");
        boton.type = "button";
        boton.className = "voto-btn";
        boton.setAttribute("aria-pressed", "false");
        var nombre = document.createElement("span");
        nombre.className = "nombre-voto";
        nombre.textContent = estado.jugadores[indice];
        var marca = document.createElement("span");
        marca.className = "marca";
        marca.setAttribute("aria-hidden", "true");
        boton.appendChild(nombre);
        boton.appendChild(marca);
        boton.addEventListener("click", function () { seleccionarVoto(indice); });
        ui.opcionesVoto.appendChild(boton);
      })(i);
    }

    actualizarBotonExpulsar();
    mostrarPantalla("votacion");
  }

  function seleccionarVoto(indice) {
    if (!estado) return;
    estado.seleccion = indice;
    var botones = ui.opcionesVoto.getElementsByTagName("button");
    for (var i = 0; i < botones.length; i++) {
      var activo = i === indice;
      botones[i].className = "voto-btn" + (activo ? " activo" : "");
      botones[i].setAttribute("aria-pressed", activo ? "true" : "false");
    }
    actualizarBotonExpulsar();
  }

  function actualizarBotonExpulsar() {
    if (!estado || estado.seleccion < 0) {
      ui.btnExpulsar.disabled = true;
      ui.btnExpulsar.textContent = "Elige a un sospechoso";
    } else {
      ui.btnExpulsar.disabled = false;
      ui.btnExpulsar.textContent = "Expulsar a " + estado.jugadores[estado.seleccion];
    }
  }

  function alPulsarExpulsar() {
    if (!estado || estado.seleccion < 0) return;

    var acusado = estado.seleccion;
    var eraImpostor = acusado === estado.impostor;
    var nombreAcusado = estado.jugadores[acusado];
    var nombreImpostor = estado.jugadores[estado.impostor];

    if (eraImpostor) {
      estado.ganador = "tripulantes";
      ui.finIcono.textContent = "🎉";
      ui.finIcono.className = "fin-icono fin-icono--verde";
      ui.finTitulo.textContent = "¡Atrapasteis al impostor!";
      ui.finSubtitulo.textContent = nombreImpostor + " era el impostor. ¡Bien visto!";
    } else {
      estado.ganador = "impostor";
      ui.finIcono.textContent = "🕵️";
      ui.finIcono.className = "fin-icono fin-icono--azul";
      ui.finTitulo.textContent = "¡Ganó el impostor!";
      ui.finSubtitulo.textContent = "Expulsasteis a " + nombreAcusado + ", pero el impostor era " + nombreImpostor + ".";
    }

    ui.finCategoria.textContent = estado.categoria;
    ui.finPalabra.textContent = estado.palabra;

    mostrarPantalla("resultado");
    enfocar(ui.btnOtra);
  }

  // ------------------------------------------------------------
  // Menú y navegación
  // ------------------------------------------------------------
  function actualizarNombres() {
    for (var i = 0; i < ui.camposNombre.length; i++) {
      ui.camposNombre[i].className = "campo-nombre" + (i < config.jugadores ? "" : " oculto");
    }
  }

  function enlazarGrupo(contenedor, callback) {
    contenedor.addEventListener("click", function (evento) {
      var boton = evento.target;
      while (boton && boton !== contenedor && boton.tagName !== "BUTTON") boton = boton.parentNode;
      if (!boton || boton === contenedor) return;
      var botones = contenedor.getElementsByTagName("button");
      for (var i = 0; i < botones.length; i++) botones[i].className = "seg-btn";
      boton.className = "seg-btn activo";
      callback(boton.getAttribute("data-valor"));
    });
  }

  function alPulsarJugar() {
    var nombres = [];
    for (var j = 1; j <= config.jugadores; j++) {
      var entrada = ui.entradasNombre[j - 1];
      var nombre = entrada ? entrada.value.replace(/^\s+|\s+$/g, "") : "";
      if (!nombre) nombre = "Jugador " + j;
      nombres.push(nombre.substr(0, MAX_NOMBRE));
    }
    iniciarPartida(nombres);
  }

  function alPulsarOtra() {
    if (!estado) {
      irAlMenu();
      return;
    }
    iniciarPartida(estado.jugadores);
  }

  function pedirSalir() {
    if (!estado) {
      irAlMenu();
      return;
    }
    var salir = true;
    try {
      salir = window.confirm("¿Salir de la partida? Se perderá la ronda.");
    } catch (e) {
      salir = true;
    }
    if (salir) irAlMenu();
  }

  function irAlMenu() {
    estado = null;
    limpiarCarta();
    vaciar(ui.opcionesVoto);
    vaciar(ui.ordenPistas);
    actualizarNombres();
    mostrarPantalla("menu");
  }

  // ------------------------------------------------------------
  // Eventos e inicio
  // ------------------------------------------------------------
  function enlazarEventos() {
    enlazarGrupo(ui.grupoJugadores, function (valor) {
      var n = parseInt(valor, 10);
      if (isNaN(n)) n = 4;
      if (n < MIN_JUGADORES) n = MIN_JUGADORES;
      if (n > MAX_JUGADORES) n = MAX_JUGADORES;
      config.jugadores = n;
      actualizarNombres();
    });

    ui.btnJugar.addEventListener("click", alPulsarJugar);
    ui.btnListo.addEventListener("click", alPulsarListo);
    ui.btnOcultar.addEventListener("click", alPulsarOcultar);
    ui.btnVotar.addEventListener("click", mostrarVotacion);
    ui.btnExpulsar.addEventListener("click", alPulsarExpulsar);
    ui.btnOtra.addEventListener("click", alPulsarOtra);
    ui.btnCambiar.addEventListener("click", irAlMenu);
    ui.btnSalirRelevo.addEventListener("click", pedirSalir);
    ui.btnSalirPistas.addEventListener("click", pedirSalir);
    ui.btnSalirVotacion.addEventListener("click", pedirSalir);
  }

  function iniciar() {
    cachearUI();
    enlazarEventos();
    actualizarNombres();
    mostrarPantalla("menu");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
