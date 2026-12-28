/* ============================================================
   El Impostor · lógica del juego
   - Jugadores ilimitados (mínimo 3): la lista se amplía con
     "Añadir jugador".
   - Varios impostores: se eligen con − / + (máximo: un impostor
     menos que los tripulantes, es decir, floor((n − 1) / 2)).
   - Partida por rondas: tras cada expulsión se revela su papel;
     se sigue jugando mientras queden impostores y tripulantes en
     superioridad. Ganan los tripulantes si expulsan a todos los
     impostores; ganan los impostores si llegan a ser tantos como
     los tripulantes.
   Sin dependencias. Funciona abriendo index.html directamente.
   ============================================================ */
(function () {
  "use strict";

  var MIN_JUGADORES = 3;
  var MAX_NOMBRE = 14;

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
      "nombres", "contador-jugadores", "btn-agregar", "pista-impostores", "btn-menos", "num-impostores", "btn-mas", "btn-jugar",
      "relevo-nombre", "btn-listo", "btn-salir-relevo",
      "carta-paso", "carta", "carta-icono", "carta-categoria", "carta-para", "carta-etiqueta", "carta-palabra", "carta-texto", "btn-ocultar",
      "resumen-partida", "orden-pistas", "btn-salir-pistas", "btn-votar",
      "opciones-voto", "btn-salir-votacion", "btn-expulsar",
      "fin-icono", "fin-titulo", "fin-subtitulo", "fin-historial", "fin-revelacion",
      "fin-categoria", "fin-palabra", "fin-impostores", "btn-continuar", "btn-otra", "btn-cambiar", "btn-terminar"
    ];
    for (var i = 0; i < ids.length; i++) {
      var clave = ids[i].replace(/-([a-z])/g, function (m, letra) { return letra.toUpperCase(); });
      ui[clave] = document.getElementById(ids[i]);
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
  var config = { nombres: ["", "", "", ""], impostores: 1 };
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

  function vaciar(elemento) {
    while (elemento.firstChild) elemento.removeChild(elemento.firstChild);
  }

  function plural(cantidad, singular, plurales) {
    return cantidad + " " + (cantidad === 1 ? singular : plurales);
  }

  // ------------------------------------------------------------
  // Menú: jugadores ilimitados e impostores
  // ------------------------------------------------------------
  function maxImpostores(totalJugadores) {
    // Siempre debe haber más tripulantes que impostores al empezar.
    return Math.max(1, Math.floor((totalJugadores - 1) / 2));
  }

  function sincronizarNombres() {
    for (var i = 0; i < config.nombres.length; i++) {
      var input = document.getElementById("nombre-" + (i + 1));
      if (input) config.nombres[i] = input.value;
    }
  }

  function actualizarConfigUI() {
    var total = config.nombres.length;
    var maximo = maxImpostores(total);
    if (config.impostores < 1) config.impostores = 1;
    if (config.impostores > maximo) config.impostores = maximo;

    ui.contadorJugadores.textContent = String(total);
    ui.numImpostores.textContent = String(config.impostores);
    ui.btnMenos.disabled = config.impostores <= 1;
    ui.btnMas.disabled = config.impostores >= maximo;

    var cuantos = config.impostores === 1 ? "1 impostor" : config.impostores + " impostores";
    ui.pistaImpostores.textContent = cuantos + " · máx. " + maximo;
  }

  function renderNombres() {
    if (!ui.nombres) return;
    vaciar(ui.nombres);
    var total = config.nombres.length;
    var sePuedeQuitar = total > MIN_JUGADORES;

    for (var i = 0; i < total; i++) {
      (function (indice) {
        var fila = document.createElement("div");
        fila.className = "campo-nombre";
        fila.id = "campo-nombre-" + (indice + 1);

        var etiqueta = document.createElement("span");
        etiqueta.textContent = "J" + (indice + 1);

        var campo = document.createElement("input");
        campo.type = "text";
        campo.id = "nombre-" + (indice + 1);
        campo.setAttribute("maxlength", String(MAX_NOMBRE));
        campo.placeholder = "Jugador " + (indice + 1);
        campo.autocomplete = "off";
        campo.autocorrect = "off";
        campo.autocapitalize = "words";
        campo.spellcheck = false;
        campo.setAttribute("aria-label", "Nombre del jugador " + (indice + 1));
        campo.value = config.nombres[indice] || "";
        campo.addEventListener("input", function () { config.nombres[indice] = campo.value; });
        campo.addEventListener("change", function () { config.nombres[indice] = campo.value; });

        fila.appendChild(etiqueta);
        fila.appendChild(campo);

        if (sePuedeQuitar) {
          var quitar = document.createElement("button");
          quitar.type = "button";
          quitar.className = "quitar-nombre";
          quitar.setAttribute("aria-label", "Quitar al jugador " + (indice + 1));
          quitar.setAttribute("title", "Quitar");
          quitar.textContent = "×";
          quitar.addEventListener("click", function () { quitarJugador(indice); });
          fila.appendChild(quitar);
        }

        ui.nombres.appendChild(fila);
      })(i);
    }

    actualizarConfigUI();
  }

  function agregarJugador() {
    sincronizarNombres();
    config.nombres.push("");
    renderNombres();
    var campos = ui.nombres.getElementsByTagName("input");
    if (campos.length) enfocar(campos[campos.length - 1]);
  }

  function quitarJugador(indice) {
    if (config.nombres.length <= MIN_JUGADORES) return;
    sincronizarNombres();
    config.nombres.splice(indice, 1);
    renderNombres();
  }

  function cambiarImpostores(delta) {
    var maximo = maxImpostores(config.nombres.length);
    var nuevo = config.impostores + delta;
    if (nuevo < 1) nuevo = 1;
    if (nuevo > maximo) nuevo = maximo;
    config.impostores = nuevo;
    actualizarConfigUI();
  }

  function alPulsarJugar() {
    sincronizarNombres();
    var nombres = [];
    for (var i = 0; i < config.nombres.length; i++) {
      var nombre = (config.nombres[i] || "").replace(/^\s+|\s+$/g, "");
      if (!nombre) nombre = "Jugador " + (i + 1);
      nombres.push(nombre.substr(0, MAX_NOMBRE));
    }
    iniciarPartida(nombres, config.impostores);
  }

  // ------------------------------------------------------------
  // Sorteo, impostores y reparto de cartas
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

  function elegirImpostores(totalJugadores, cuantos) {
    var bolsa = [];
    var i;
    for (i = 0; i < totalJugadores; i++) bolsa.push(i);
    // Mezcla de Fisher-Yates
    for (i = bolsa.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var cambio = bolsa[i];
      bolsa[i] = bolsa[j];
      bolsa[j] = cambio;
    }
    var elegidos = bolsa.slice(0, cuantos);
    elegidos.sort(function (a, b) { return a - b; });
    return elegidos;
  }

  function iniciarPartida(nombres, numImpostores) {
    var total = nombres.length;
    var cuantos = Math.min(maxImpostores(total), Math.max(1, numImpostores || 1));
    var sorteo = elegirSorteo();

    estado = {
      jugadores: nombres.slice(),
      totalImpostores: cuantos,
      impostores: elegirImpostores(total, cuantos),
      categoria: sorteo.categoria,
      palabra: sorteo.palabra,
      indice: 0,
      vivos: [],
      ronda: 1,
      seleccion: -1,
      eliminados: [],
      acusado: -1,
      eraImpostor: false,
      finalizada: false
    };
    for (var i = 0; i < total; i++) estado.vivos.push(i);

    limpiarCarta();
    mostrarRelevo();
  }

  function esImpostor(indiceJugador) {
    return estado.impostores.indexOf(indiceJugador) !== -1;
  }

  function contarImpostoresVivos() {
    var total = 0;
    for (var i = 0; i < estado.vivos.length; i++) {
      if (esImpostor(estado.vivos[i])) total++;
    }
    return total;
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

    ui.cartaPaso.textContent = "Jugador " + (estado.indice + 1) + " de " + total;
    ui.cartaCategoria.textContent = estado.categoria;
    ui.cartaPara.textContent = "Para " + nombre;

    if (esImpostor(estado.indice)) {
      ui.carta.className = "carta carta--impostor";
      ui.cartaIcono.textContent = "🕵️";
      ui.cartaEtiqueta.textContent = "Tu papel";
      ui.cartaPalabra.textContent = "¡Eres el impostor!";
      if (estado.totalImpostores > 1) {
        ui.cartaTexto.textContent = "No sabes cuál es la palabra secreta. Hay " + estado.totalImpostores +
          " impostores en total y tú eres uno de ellos. Escucha las pistas, improvisa y que no te descubran.";
      } else {
        ui.cartaTexto.textContent = "No sabes cuál es la palabra secreta. Escucha las pistas, improvisa y que no te descubran.";
      }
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
  // Pistas (solo jugadores en pie; el orden se mantiene)
  // ------------------------------------------------------------
  function mostrarPistas() {
    vaciar(ui.ordenPistas);
    vaciar(ui.opcionesVoto);
    estado.seleccion = -1;
    for (var i = 0; i < estado.vivos.length; i++) {
      var indiceJugador = estado.vivos[i];
      var fila = document.createElement("li");
      var numero = document.createElement("span");
      numero.className = "numero-pista";
      numero.textContent = String(i + 1);
      var nombre = document.createElement("span");
      nombre.className = "nombre-pista";
      nombre.textContent = estado.jugadores[indiceJugador];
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

    var impVivos = contarImpostoresVivos();
    var tripulantes = estado.vivos.length - impVivos;
    if (estado.ronda === 1) {
      ui.resumenPartida.textContent = estado.jugadores.length + " jugadores · " +
        plural(estado.totalImpostores, "impostor", "impostores") + " entre vosotros";
    } else {
      ui.resumenPartida.textContent = "Ronda " + estado.ronda + " · quedan " +
        plural(estado.vivos.length, "jugador", "jugadores") + ": " +
        plural(tripulantes, "tripulante", "tripulantes") + " y " +
        plural(impVivos, "impostor", "impostores");
    }

    mostrarPantalla("pistas");
    enfocar(ui.btnVotar);
  }

  // ------------------------------------------------------------
  // Votación
  // ------------------------------------------------------------
  function mostrarVotacion() {
    if (!estado) return;
    estado.seleccion = -1;
    vaciar(ui.opcionesVoto);

    for (var k = 0; k < estado.vivos.length; k++) {
      (function (indiceJugador) {
        var boton = document.createElement("button");
        boton.type = "button";
        boton.className = "voto-btn";
        boton.setAttribute("aria-pressed", "false");
        boton.setAttribute("data-jugador", String(indiceJugador));
        var nombre = document.createElement("span");
        nombre.className = "nombre-voto";
        nombre.textContent = estado.jugadores[indiceJugador];
        var marca = document.createElement("span");
        marca.className = "marca";
        marca.setAttribute("aria-hidden", "true");
        boton.appendChild(nombre);
        boton.appendChild(marca);
        boton.addEventListener("click", function () { seleccionarVoto(indiceJugador); });
        ui.opcionesVoto.appendChild(boton);
      })(estado.vivos[k]);
    }

    actualizarBotonExpulsar();
    mostrarPantalla("votacion");
  }

  function seleccionarVoto(indiceJugador) {
    if (!estado) return;
    estado.seleccion = indiceJugador;
    var botones = ui.opcionesVoto.getElementsByTagName("button");
    for (var i = 0; i < botones.length; i++) {
      var activo = botones[i].getAttribute("data-jugador") === String(indiceJugador);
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
    var eraImpostor = esImpostor(acusado);
    var posicion = estado.vivos.indexOf(acusado);
    if (posicion !== -1) estado.vivos.splice(posicion, 1);
    estado.eliminados.push({ jugador: acusado, eraImpostor: eraImpostor });
    estado.acusado = acusado;
    estado.eraImpostor = eraImpostor;

    mostrarResultadoVotacion();
  }

  // ------------------------------------------------------------
  // Resultado: parcial (sigue la partida) o final
  // ------------------------------------------------------------
  function pintarHistorial() {
    vaciar(ui.finHistorial);
    for (var i = 0; i < estado.eliminados.length; i++) {
      var eliminado = estado.eliminados[i];
      var pill = document.createElement("span");
      pill.className = "pill-historial" + (eliminado.eraImpostor ? " pill-historial--impostor" : "");
      pill.textContent = estado.jugadores[eliminado.jugador] + (eliminado.eraImpostor ? " · Impostor" : " · Tripulante");
      ui.finHistorial.appendChild(pill);
    }
  }

  function pintarImpostores() {
    vaciar(ui.finImpostores);
    var etiqueta = document.createElement("span");
    etiqueta.className = "etiqueta-impostores";
    etiqueta.textContent = estado.totalImpostores === 1 ? "Impostor:" : "Impostores:";
    ui.finImpostores.appendChild(etiqueta);
    for (var i = 0; i < estado.impostores.length; i++) {
      var chip = document.createElement("span");
      chip.className = "pill-impostor";
      chip.textContent = estado.jugadores[estado.impostores[i]];
      ui.finImpostores.appendChild(chip);
    }
  }

  function mostrarResultadoVotacion() {
    var nombreAcusado = estado.jugadores[estado.acusado];
    var impVivos = contarImpostoresVivos();
    var tripulantesVivos = estado.vivos.length - impVivos;
    var totalImp = estado.totalImpostores;

    var finalizada = false;
    var ganador = null;
    if (impVivos === 0) {
      finalizada = true;
      ganador = "tripulantes";
    } else if (impVivos >= tripulantesVivos) {
      finalizada = true;
      ganador = "impostores";
    }
    estado.finalizada = finalizada;

    // --- Resultado parcial: la partida continúa ---
    if (!finalizada) {
      ui.finIcono.textContent = estado.eraImpostor ? "🕵️" : "😬";
      ui.finIcono.className = "fin-icono " + (estado.eraImpostor ? "fin-icono--verde" : "fin-icono--azul");
      if (estado.eraImpostor) {
        ui.finTitulo.textContent = "¡Atrapasteis a un impostor!";
        ui.finSubtitulo.textContent = nombreAcusado + " era impostor. Quedan " +
          plural(impVivos, "impostor", "impostores") + " y " +
          plural(tripulantesVivos, "tripulante", "tripulantes") + ".";
      } else {
        ui.finTitulo.textContent = "Era un tripulante…";
        ui.finSubtitulo.textContent = nombreAcusado + " no era impostor. Quedan " +
          plural(impVivos, "impostor", "impostores") + " y " +
          plural(tripulantesVivos, "tripulante", "tripulantes") + ".";
      }

      pintarHistorial();
      ui.finHistorial.className = "fin-historial";

      // Sin revelar la palabra mientras la partida siga viva
      ui.finCategoria.textContent = "";
      ui.finPalabra.textContent = "";
      vaciar(ui.finImpostores);
      ui.finRevelacion.className = "revelacion oculto";

      ui.btnContinuar.className = "btn btn--primario";
      ui.btnOtra.className = "btn btn--primario oculto";
      ui.btnCambiar.className = "btn btn--secundario oculto";
      ui.btnTerminar.className = "relevo-salir";

      mostrarPantalla("resultado");
      enfocar(ui.btnContinuar);
      return;
    }

    // --- Resultado final ---
    ui.finHistorial.className = "fin-historial oculto";
    vaciar(ui.finHistorial);
    ui.finCategoria.textContent = estado.categoria;
    ui.finPalabra.textContent = estado.palabra;
    pintarImpostores();
    ui.finRevelacion.className = "revelacion";

    if (ganador === "tripulantes") {
      ui.finIcono.textContent = "🎉";
      ui.finIcono.className = "fin-icono fin-icono--verde";
      if (totalImp === 1) {
        ui.finTitulo.textContent = "¡Atrapasteis al impostor!";
        ui.finSubtitulo.textContent = estado.jugadores[estado.impostores[0]] + " era el impostor. ¡Bien visto!";
      } else {
        ui.finTitulo.textContent = "¡Atrapasteis a todos los impostores!";
        ui.finSubtitulo.textContent = "Expulsasteis a los " + totalImp + " impostores. ¡Bien visto!";
      }
    } else {
      ui.finIcono.textContent = "🕵️";
      ui.finIcono.className = "fin-icono fin-icono--azul";
      if (totalImp === 1) {
        ui.finTitulo.textContent = "¡Ganó el impostor!";
        ui.finSubtitulo.textContent = "Nadie descubrió a " + estado.jugadores[estado.impostores[0]] + " a tiempo.";
      } else {
        ui.finTitulo.textContent = "¡Ganaron los impostores!";
        ui.finSubtitulo.textContent = "Los impostores ya son tantos como los tripulantes. Quedan " +
          plural(impVivos, "impostor", "impostores") + " en juego.";
      }
    }

    ui.btnContinuar.className = "btn btn--primario oculto";
    ui.btnOtra.className = "btn btn--primario";
    ui.btnCambiar.className = "btn btn--secundario";
    ui.btnTerminar.className = "relevo-salir oculto";

    mostrarPantalla("resultado");
    enfocar(ui.btnOtra);
  }

  function alPulsarContinuar() {
    if (!estado || estado.finalizada) return;
    estado.ronda++;
    estado.seleccion = -1;
    mostrarPistas();
  }

  // ------------------------------------------------------------
  // Menú y navegación
  // ------------------------------------------------------------
  function alPulsarOtra() {
    if (!estado) {
      irAlMenu();
      return;
    }
    iniciarPartida(estado.jugadores, estado.totalImpostores);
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
    vaciar(ui.finHistorial);
    vaciar(ui.finImpostores);
    renderNombres();
    mostrarPantalla("menu");
  }

  // ------------------------------------------------------------
  // Eventos e inicio
  // ------------------------------------------------------------
  function enlazarEventos() {
    ui.btnAgregar.addEventListener("click", agregarJugador);
    ui.btnMenos.addEventListener("click", function () { cambiarImpostores(-1); });
    ui.btnMas.addEventListener("click", function () { cambiarImpostores(1); });

    ui.btnJugar.addEventListener("click", alPulsarJugar);
    ui.btnListo.addEventListener("click", alPulsarListo);
    ui.btnOcultar.addEventListener("click", alPulsarOcultar);
    ui.btnVotar.addEventListener("click", mostrarVotacion);
    ui.btnExpulsar.addEventListener("click", alPulsarExpulsar);
    ui.btnContinuar.addEventListener("click", alPulsarContinuar);
    ui.btnOtra.addEventListener("click", alPulsarOtra);
    ui.btnCambiar.addEventListener("click", irAlMenu);
    ui.btnTerminar.addEventListener("click", pedirSalir);
    ui.btnSalirRelevo.addEventListener("click", pedirSalir);
    ui.btnSalirPistas.addEventListener("click", pedirSalir);
    ui.btnSalirVotacion.addEventListener("click", pedirSalir);
  }

  function iniciar() {
    cachearUI();
    enlazarEventos();
    renderNombres();
    mostrarPantalla("menu");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
