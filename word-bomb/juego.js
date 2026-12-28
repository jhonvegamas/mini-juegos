/* ============================================================
   Bomba de Palabras · lógica del juego
   Sin dependencias. Funciona abriendo index.html directamente.
   ============================================================ */
(function () {
  "use strict";

  // ------------------------------------------------------------
  // Constantes
  // ------------------------------------------------------------
  var VIDAS_INICIALES = 3;
  var SEGUNDOS_BASE = 11;
  var CLAVE_RECORD = "bomba_palabras_record";
  var LIMITE_RECIENTES = 16;
  var MAX_NOMBRE = 14;

  // Niveles de dificultad de las pistas.
  // Deben coincidir con NIVELES de herramientas/generar_palabras.py
  //   hasta: a partir de esta "vuelta" (aciertos totales) se pasa al siguiente nivel
  //   cN: mínimo de apariciones de la pista en las 10.000 palabras más frecuentes
  //   tN: mínimo de palabras del diccionario que contienen la pista
  //   p4: probabilidad de que salga una pista de 4 letras
  var NIVELES = [
    { hasta: 6,       c2: 100, t2: 900, c3: 40, t3: 300, c4: 0, t4: 0,   p4: 0 },
    { hasta: 14,      c2: 60,  t2: 500, c3: 20, t3: 180, c4: 0, t4: 0,   p4: 0 },
    { hasta: 26,      c2: 30,  t2: 300, c3: 10, t3: 100, c4: 0, t4: 0,   p4: 0 },
    { hasta: 42,      c2: 18,  t2: 230, c3: 5,  t3: 65,  c4: 8, t4: 120, p4: 0.10 },
    { hasta: 9999999, c2: 10,  t2: 180, c3: 3,  t3: 45,  c4: 5, t4: 80,  p4: 0.15 }
  ];

  var CPU_NIVELES = {
    facil:   { etiqueta: "Fácil",   min: 0.72, max: 0.90, fallo: 0.16 },
    normal:  { etiqueta: "Normal",  min: 0.50, max: 0.68, fallo: 0.06 },
    dificil: { etiqueta: "Difícil", min: 0.28, max: 0.42, fallo: 0.0 }
  };

  var MAPA_ACENTOS = {
    "á": "a", "à": "a", "ä": "a", "â": "a", "ã": "a",
    "é": "e", "è": "e", "ë": "e", "ê": "e",
    "í": "i", "ì": "i", "ï": "i", "î": "i",
    "ó": "o", "ò": "o", "ö": "o", "ô": "o", "õ": "o",
    "ú": "u", "ù": "u", "ü": "u", "û": "u",
    "ñ": "n", "ç": "c"
  };

  // ------------------------------------------------------------
  // Utilidades
  // ------------------------------------------------------------
  function ahora() {
    return Date.now ? Date.now() : new Date().getTime();
  }

  // Minúsculas, sin tildes, Ñ->N y solo letras a-z (igual que Word Bomb en español)
  function normalizar(texto) {
    var t = String(texto || "").toLowerCase();
    if (t.normalize) {
      t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    } else {
      t = t.replace(/[^\x00-\x7F]/g, function (c) { return MAPA_ACENTOS[c] || c; });
    }
    return t.replace(/[^a-z]/g, "");
  }

  function escaparHTML(texto) {
    return String(texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function repetir(texto, veces) {
    var salida = "";
    for (var i = 0; i < veces; i++) salida += texto;
    return salida;
  }

  function vibrar(patron) {
    try {
      // Si el navegador exige un toque previo del usuario, no lo intentamos siquiera
      if (!navigator.vibrate) return;
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      navigator.vibrate(patron);
    } catch (e) { /* sin vibración */ }
  }

  function leerNumero(clave, porDefecto) {
    try {
      var valor = window.localStorage.getItem(clave);
      if (valor !== null) {
        var numero = parseInt(valor, 10);
        if (!isNaN(numero)) return numero;
      }
    } catch (e) { /* almacenamiento no disponible */ }
    return porDefecto;
  }

  function guardar(clave, valor) {
    try {
      window.localStorage.setItem(clave, String(valor));
    } catch (e) { /* almacenamiento no disponible */ }
  }

  // ------------------------------------------------------------
  // Diccionario y pistas
  // ------------------------------------------------------------
  var DATOS = window.WB_DATOS || { palabras: "", conteos: {}, comunes: {} };
  var PALABRAS = DATOS.palabras ? DATOS.palabras.split(" ") : [];
  var CONTEOS = {
    2: (DATOS.conteos && DATOS.conteos["2"]) || {},
    3: (DATOS.conteos && DATOS.conteos["3"]) || {},
    4: (DATOS.conteos && DATOS.conteos["4"]) || {}
  };
  var COMUNES = {
    2: (DATOS.comunes && DATOS.comunes["2"]) || {},
    3: (DATOS.comunes && DATOS.comunes["3"]) || {},
    4: (DATOS.comunes && DATOS.comunes["4"]) || {}
  };

  // Búsqueda binaria en la lista ordenada de palabras
  function existePalabra(palabra) {
    var bajo = 0;
    var alto = PALABRAS.length - 1;
    while (bajo <= alto) {
      var medio = (bajo + alto) >> 1;
      var actual = PALABRAS[medio];
      if (actual === palabra) return true;
      if (actual < palabra) bajo = medio + 1;
      else alto = medio - 1;
    }
    return false;
  }

  // POOLS[i][2|3|4] = pistas válidas para el nivel i
  var POOLS = [];

  function construirPools() {
    POOLS = [];
    for (var i = 0; i < NIVELES.length; i++) {
      var n = NIVELES[i];
      POOLS.push({
        2: filtrarPistas(COMUNES[2], CONTEOS[2], n.c2, n.t2),
        3: filtrarPistas(COMUNES[3], CONTEOS[3], n.c3, n.t3),
        4: n.t4 > 0 ? filtrarPistas(COMUNES[4], CONTEOS[4], n.c4, n.t4) : []
      });
    }
  }

  function filtrarPistas(comunes, totales, minComunes, minTotal) {
    var salida = [];
    for (var clave in comunes) {
      if (Object.prototype.hasOwnProperty.call(comunes, clave)) {
        if (comunes[clave] >= minComunes && totales[clave] >= minTotal) salida.push(clave);
      }
    }
    return salida;
  }

  // ------------------------------------------------------------
  // Referencias al DOM
  // ------------------------------------------------------------
  var ui = {};

  function cachearUI() {
    var ids = [
      "app", "pantalla-menu", "pantalla-juego", "pantalla-fin",
      "selector-modo", "panel-solo", "panel-cpu", "panel-local", "record-solo",
      "grupo-rivales", "grupo-dificultad", "grupo-jugadores",
      "btn-jugar", "btn-salir", "juego-modo",
      "jugadores", "bomba", "barra-tiempo", "barra-relleno", "tiempo-num",
      "fichas", "aviso", "form-palabra", "input-palabra", "btn-enviar", "pie-juego",
      "fin-icono", "fin-titulo", "fin-subtitulo", "fin-stats", "btn-otra", "btn-menu",
      "relevo", "relevo-nombre", "btn-listo", "btn-relevo-salir",
      "toast", "explosion"
    ];
    for (var i = 0; i < ids.length; i++) {
      var clave = ids[i].replace(/-([a-z])/g, function (m, letra) { return letra.toUpperCase(); });
      ui[clave] = document.getElementById(ids[i]);
    }
    ui.botonesModo = ui.selectorModo.getElementsByTagName("button");
    ui.camposNombre = [];
    ui.entradasNombre = [];
    for (var n = 1; n <= 6; n++) {
      ui.camposNombre.push(document.getElementById("campo-nombre-" + n));
      ui.entradasNombre.push(document.getElementById("nombre-" + n));
    }
  }

  // ------------------------------------------------------------
  // Estado general
  // ------------------------------------------------------------
  var pantallaActual = "menu";
  var config = { modo: "solo", rivales: 1, dificultad: "normal", jugadores: 2 };
  var record = leerNumero(CLAVE_RECORD, 0);
  var ultimaPartida = null;
  var estado = null;

  var timers = [];          // timeouts de la ronda (CPU, transición tras explosión)
  var toastTimer = null;
  var explosionTimer = null;
  var errorTimer = null;
  var sacudidaTimer = null;

  var claseRelojActual = "";
  var bombaPeligro = false;

  // ------------------------------------------------------------
  // Pantallas
  // ------------------------------------------------------------
  function mostrarPantalla(nombre) {
    pantallaActual = nombre;
    ui.pantallaMenu.className = "pantalla menu" + (nombre === "menu" ? "" : " oculto");
    ui.pantallaJuego.className = "pantalla" + (nombre === "juego" ? "" : " oculto");
    ui.pantallaFin.className = "pantalla" + (nombre === "fin" ? "" : " oculto");
    try { window.scrollTo(0, 0); } catch (e) { /* da igual */ }
  }

  // ------------------------------------------------------------
  // Temporización
  // ------------------------------------------------------------
  function programar(fn, ms) {
    var id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function limpiarTimers() {
    for (var i = 0; i < timers.length; i++) window.clearTimeout(timers[i]);
    timers = [];
  }

  function limpiarOverlays() {
    window.clearTimeout(toastTimer);
    window.clearTimeout(explosionTimer);
    window.clearTimeout(errorTimer);
    window.clearTimeout(sacudidaTimer);
    if (ui.toast) ui.toast.className = "toast";
    if (ui.explosion) ui.explosion.className = "explosion";
    if (ui.relevo) ui.relevo.className = "relevo";
    if (ui.app) ui.app.className = "app";
    if (ui.inputPalabra) ui.inputPalabra.className = "";
  }

  // Segundos que dura el turno según las palabras acertadas hasta ahora.
  // Empieza en 11 s, baja 0,5 s cada 4 aciertos; suelo: 6 s, 5 s (tras 100) y 4 s (tras 300).
  function segundosDeTurno(vuelta) {
    var piso = vuelta >= 300 ? 4 : (vuelta >= 100 ? 5 : 6);
    var segundos = SEGUNDOS_BASE - 0.5 * Math.floor(vuelta / 4);
    return Math.max(piso, segundos);
  }

  // ------------------------------------------------------------
  // Elegir pista
  // ------------------------------------------------------------
  function indiceNivel(vuelta) {
    for (var i = 0; i < NIVELES.length; i++) {
      if (vuelta < NIVELES[i].hasta) return i;
    }
    return NIVELES.length - 1;
  }

  function promptDisponible(pista, totales) {
    if (estado.recientes.indexOf(pista) !== -1) return false;
    var usadas = estado.usadosPrompt[pista] || 0;
    return (totales[pista] - usadas) >= 3;
  }

  function tomarPrompt(lista, largo) {
    if (!lista || !lista.length) return null;
    var totales = CONTEOS[largo];
    var i, pista;
    for (i = 0; i < 40; i++) {
      pista = lista[Math.floor(Math.random() * lista.length)];
      if (promptDisponible(pista, totales)) return pista;
    }
    // Barrido completo por si quedan pocas pistas libres
    var inicio = Math.floor(Math.random() * lista.length);
    for (i = 0; i < lista.length; i++) {
      pista = lista[(inicio + i) % lista.length];
      if (promptDisponible(pista, totales)) return pista;
    }
    return null;
  }

  function elegirPrompt() {
    var idx = indiceNivel(estado.vuelta);
    var nivel = NIVELES[idx];
    var pool = POOLS[idx];
    var orden = [];
    if (nivel.p4 > 0 && pool[4].length && Math.random() < nivel.p4) orden.push(4);
    if (Math.random() < 0.5) { orden.push(2); orden.push(3); }
    else { orden.push(3); orden.push(2); }
    if (nivel.p4 > 0 && orden.indexOf(4) === -1) orden.push(4);

    for (var i = 0; i < orden.length; i++) {
      var pista = tomarPrompt(pool[orden[i]], orden[i]);
      if (pista) return pista;
    }
    return respaldoPrompt();
  }

  // Último recurso: cualquier pista con al menos una palabra sin usar
  function respaldoPrompt() {
    var largos = [2, 3, 4];
    var i, k;
    var ultimoPool = POOLS[POOLS.length - 1];
    for (i = 0; i < largos.length; i++) {
      var largo = largos[i];
      var lista = ultimoPool[largo];
      var totales = CONTEOS[largo];
      for (k = 0; k < lista.length; k++) {
        var pista = lista[k];
        if (estado.recientes.indexOf(pista) === -1 && (totales[pista] - (estado.usadosPrompt[pista] || 0)) >= 1) return pista;
      }
    }
    for (i = 0; i < largos.length; i++) {
      var L = largos[i];
      var claves = Object.keys(CONTEOS[L]);
      for (k = 0; k < claves.length; k++) {
        var q = claves[k];
        if ((CONTEOS[L][q] - (estado.usadosPrompt[q] || 0)) >= 1) return q;
      }
    }
    return "ar";
  }

  function marcarUsada(palabra) {
    estado.usadas[palabra] = true;
    for (var largo = 2; largo <= 4; largo++) {
      var totales = CONTEOS[largo];
      var vistos = {};
      for (var i = 0; i + largo <= palabra.length; i++) {
        var trozo = palabra.substr(i, largo);
        if (vistos[trozo]) continue;
        vistos[trozo] = true;
        if (totales[trozo] !== undefined) {
          estado.usadosPrompt[trozo] = (estado.usadosPrompt[trozo] || 0) + 1;
        }
      }
    }
  }

  // ------------------------------------------------------------
  // Acceso a jugadores
  // ------------------------------------------------------------
  function jugadorActual() {
    return estado.jugadores[estado.turno];
  }

  function siguienteVivo(desde) {
    var n = estado.jugadores.length;
    for (var paso = 1; paso <= n; paso++) {
      var i = (desde + paso) % n;
      if (estado.jugadores[i].vidas > 0) return i;
    }
    return desde;
  }

  function contarVivos() {
    var total = 0;
    for (var i = 0; i < estado.jugadores.length; i++) {
      if (estado.jugadores[i].vidas > 0) total++;
    }
    return total;
  }

  function jugadorVivo() {
    for (var i = 0; i < estado.jugadores.length; i++) {
      if (estado.jugadores[i].vidas > 0) return estado.jugadores[i];
    }
    return null;
  }

  // ------------------------------------------------------------
  // Inicio de partida y de ronda
  // ------------------------------------------------------------
  function iniciarPartida(partida) {
    limpiarTimers();
    limpiarOverlays();

    var jugadores = [];
    for (var i = 0; i < partida.jugadores.length; i++) {
      var datos = partida.jugadores[i];
      jugadores.push({
        nombre: datos.nombre,
        cpu: !!datos.cpu,
        vidas: VIDAS_INICIALES,
        aciertos: 0
      });
    }

    ultimaPartida = partida;
    estado = {
      modo: partida.modo,
      dificultad: partida.dificultad || "normal",
      jugadores: jugadores,
      turno: partida.modo === "local" ? Math.floor(Math.random() * jugadores.length) : 0,
      vuelta: 0,
      usadas: Object.create(null),
      usadosPrompt: Object.create(null),
      recientes: [],
      prompt: "",
      duracion: SEGUNDOS_BASE * 1000,
      fin: 0,
      corriendo: false,
      esperandoRelevo: false,
      rondaId: 0,
      aciertos: 0
    };

    claseRelojActual = "";
    bombaPeligro = false;
    ui.bomba.className = "bomba";
    ui.barraTiempo.className = "barra-tiempo verde";

    if (estado.modo === "solo") ui.juegoModo.textContent = "Solo";
    else if (estado.modo === "cpu") ui.juegoModo.textContent = "Vs. CPU";
    else ui.juegoModo.textContent = "Amigos";

    mostrarPantalla("juego");
    if (estado.modo === "local") pedirRelevo();
    else iniciarRonda();
  }

  // ------------------------------------------------------------
  // Relevo del celular (modo Amigos): el turno no arranca hasta
  // que el siguiente jugador pulsa "¡Listo!".
  // ------------------------------------------------------------
  function ocultarRelevo() {
    if (ui.relevo) ui.relevo.className = "relevo";
  }

  function pedirRelevo() {
    if (!estado) return;
    limpiarTimers();
    estado.rondaId++;
    estado.corriendo = false;
    estado.esperandoRelevo = true;

    var jugador = jugadorActual();
    estado.duracion = segundosDeTurno(estado.vuelta) * 1000;
    estado.fin = 0;

    // La pantalla de juego queda congelada y lista para cuando llegue el relevo
    window.clearTimeout(toastTimer);
    ui.toast.className = "toast";
    ui.inputPalabra.value = "";
    ui.inputPalabra.className = "";
    ui.inputPalabra.disabled = false;
    ui.inputPalabra.readOnly = true;
    ui.inputPalabra.placeholder = "Pasa el celular…";
    ui.btnEnviar.disabled = true;
    ui.fichas.className = "fichas";
    ui.fichas.innerHTML = '<span class="ficha" aria-hidden="true">?</span>';
    ui.fichas.setAttribute("aria-label", "Turno de " + jugador.nombre);
    actualizarReloj(estado.duracion);
    ponerAviso("", "");
    renderJugadores();
    actualizarPie();

    ui.relevoNombre.textContent = jugador.nombre;
    ui.relevo.className = "relevo visible";
    try { ui.inputPalabra.blur(); } catch (e) { /* sin foco */ }
    try { ui.btnListo.focus(); } catch (e) { /* sin foco */ }
  }

  function confirmarRelevo() {
    if (!estado || estado.modo !== "local" || !estado.esperandoRelevo) return;
    estado.esperandoRelevo = false;
    ocultarRelevo();
    iniciarRonda();
  }

  function iniciarRonda() {
    limpiarTimers();
    ocultarRelevo();
    estado.esperandoRelevo = false;
    estado.rondaId++;
    var idRonda = estado.rondaId;
    var jugador = jugadorActual();

    estado.prompt = elegirPrompt();
    estado.duracion = segundosDeTurno(estado.vuelta) * 1000;
    estado.fin = ahora() + estado.duracion;
    estado.corriendo = true;

    ui.inputPalabra.value = "";
    ui.inputPalabra.className = "";
    renderJugadores();
    renderPrompt(estado.prompt);
    actualizarReloj(estado.duracion);
    ponerAviso("", "");
    actualizarPie();

    if (jugador.cpu) {
      // readOnly (y no disabled) para que el teclado del móvil no se cierre entre turnos
      ui.inputPalabra.disabled = false;
      ui.inputPalabra.readOnly = true;
      ui.inputPalabra.placeholder = "Turno de la CPU…";
      ui.btnEnviar.disabled = true;
      ponerAviso("🤖 " + jugador.nombre + " está pensando…", "info");
      programarTurnoCPU(jugador, idRonda);
    } else {
      ui.inputPalabra.disabled = false;
      ui.inputPalabra.readOnly = false;
      ui.inputPalabra.placeholder = "Escribe una palabra…";
      ui.btnEnviar.disabled = false;
      enfocarEntrada();
    }
  }

  function enfocarEntrada() {
    try { ui.inputPalabra.focus(); } catch (e) { /* sin foco */ }
  }

  function renderPrompt(pista) {
    ui.fichas.className = "fichas fichas--" + pista.length;
    ui.fichas.innerHTML = "";
    var letras = [];
    for (var i = 0; i < pista.length; i++) {
      var letra = pista.charAt(i).toUpperCase();
      letras.push(letra);
      var ficha = document.createElement("span");
      ficha.className = "ficha";
      ficha.textContent = letra;
      ficha.style.animationDelay = (i * 70) + "ms";
      ui.fichas.appendChild(ficha);
    }
    ui.fichas.setAttribute("aria-label", "Contiene: " + letras.join(", "));
  }

  function corazones(vidas, conPerdidos) {
    var texto = repetir("❤️", Math.max(0, vidas));
    if (conPerdidos) texto += repetir("🖤", Math.max(0, VIDAS_INICIALES - vidas));
    return texto;
  }

  function renderJugadores() {
    if (!estado) return;
    var i, html = "";

    if (estado.modo === "solo") {
      var vidas = estado.jugadores[0].vidas;
      ui.jugadores.innerHTML = '<span class="corazones corazones--grandes" aria-label="' + vidas +
        ' de ' + VIDAS_INICIALES + ' vidas">' + corazones(vidas, true) + "</span>";
      return;
    }

    for (i = 0; i < estado.jugadores.length; i++) {
      var j = estado.jugadores[i];
      var clases = "jugador";
      if (j.vidas > 0) {
        if (i === estado.turno) clases += " activo";
      } else {
        clases += " eliminado";
      }
      var etiqueta = j.nombre + (j.vidas > 0
        ? ", " + j.vidas + (j.vidas === 1 ? " vida" : " vidas")
        : ", eliminado");
      html += '<div class="' + clases + '" title="' + escaparHTML(etiqueta) + '">' +
        '<span class="nombre">' + escaparHTML(j.nombre) + "</span>" +
        '<span class="vidas">' + (j.vidas > 0 ? corazones(j.vidas, false) : "💀") + "</span>" +
        "</div>";
    }
    ui.jugadores.innerHTML = html;
  }

  function actualizarPie() {
    if (!estado) return;
    if (estado.modo === "solo") {
      var mejor = Math.max(record, estado.aciertos);
      ui.pieJuego.textContent = "Palabras: " + estado.aciertos + " · Récord: " + mejor;
    } else if (estado.modo === "cpu") {
      ui.pieJuego.textContent = "Dificultad: " + CPU_NIVELES[estado.dificultad].etiqueta + " · Aciertos: " + estado.vuelta;
    } else {
      ui.pieJuego.textContent = estado.jugadores.length + " jugadores · Aciertos: " + estado.vuelta;
    }
  }

  function actualizarReloj(restante) {
    if (!estado) return;
    var fraccion = restante / estado.duracion;
    if (fraccion < 0) fraccion = 0;
    if (fraccion > 1) fraccion = 1;

    ui.barraRelleno.style.width = (fraccion * 100).toFixed(1) + "%";
    var decimas = Math.ceil(Math.max(0, restante) / 100) / 10;
    ui.tiempoNum.textContent = decimas.toFixed(1);

    var clase = fraccion > 0.5 ? "verde" : (fraccion > 0.25 ? "ambar" : "rojo");
    if (clase !== claseRelojActual) {
      claseRelojActual = clase;
      ui.barraTiempo.className = "barra-tiempo " + clase;
    }

    // La bomba tiembla más rápido según se acerca la explosión
    ui.bomba.style.animationDuration = (0.18 + 0.72 * fraccion).toFixed(2) + "s";
    if (fraccion < 0.25) {
      if (!bombaPeligro) { bombaPeligro = true; ui.bomba.className = "bomba peligro"; }
    } else if (bombaPeligro) {
      bombaPeligro = false;
      ui.bomba.className = "bomba";
    }
  }

  function tick() {
    if (!estado || !estado.corriendo) return;
    var restante = estado.fin - ahora();
    if (restante <= 0) {
      actualizarReloj(0);
      explotar();
      return;
    }
    actualizarReloj(restante);
  }

  // ------------------------------------------------------------
  // Avisos y efectos
  // ------------------------------------------------------------
  function ponerAviso(texto, tipo) {
    ui.aviso.textContent = texto || "";
    ui.aviso.className = "aviso" + (tipo ? " " + tipo : "");
  }

  function mostrarToast(texto, tipo) {
    ui.toast.textContent = texto;
    ui.toast.className = "toast visible" + (tipo ? " " + tipo : "");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      ui.toast.className = "toast";
    }, 1200);
  }

  function animarExplosion() {
    ui.explosion.textContent = "💥";
    ui.explosion.className = "explosion";
    // Forzar reinicio de la animación
    var reinicio = ui.explosion.offsetWidth;
    if (reinicio < 0) reinicio = 0;
    ui.explosion.className = "explosion visible";
    window.clearTimeout(explosionTimer);
    explosionTimer = window.setTimeout(function () {
      ui.explosion.className = "explosion";
    }, 950);

    ui.app.className = "app sacudida-fuerte";
    window.clearTimeout(sacudidaTimer);
    sacudidaTimer = window.setTimeout(function () {
      ui.app.className = "app";
    }, 520);
  }

  function fallo(mensaje) {
    ponerAviso(mensaje, "error");
    vibrar(35);
    ui.inputPalabra.className = "";
    var reinicio = ui.inputPalabra.offsetWidth;
    if (reinicio < 0) reinicio = 0;
    ui.inputPalabra.className = "error";
    window.clearTimeout(errorTimer);
    errorTimer = window.setTimeout(function () {
      ui.inputPalabra.className = "";
    }, 380);
    try {
      ui.inputPalabra.focus();
      ui.inputPalabra.select();
    } catch (e) { /* sin foco */ }
  }

  // ------------------------------------------------------------
  // Jugar una palabra
  // ------------------------------------------------------------
  function alEnviar(evento) {
    if (evento && evento.preventDefault) evento.preventDefault();
    if (!estado || !estado.corriendo) return;
    var jugador = jugadorActual();
    if (jugador.cpu) return;

    var palabra = normalizar(ui.inputPalabra.value);
    if (!palabra) {
      ui.inputPalabra.value = "";
      return;
    }
    var visible = palabra.toUpperCase();

    if (palabra.indexOf(estado.prompt) === -1) {
      fallo("La palabra debe contener «" + estado.prompt.toUpperCase() + "».");
      return;
    }
    if (estado.usadas[palabra]) {
      fallo("Ya usaste «" + visible + "». Prueba con otra palabra.");
      return;
    }
    if (!existePalabra(palabra)) {
      fallo("«" + visible + "» no está en el diccionario.");
      return;
    }
    aceptarPalabra(palabra, jugador, false);
  }

  function aceptarPalabra(palabra, jugador, esCPU) {
    marcarUsada(palabra);
    estado.recientes.push(estado.prompt);
    if (estado.recientes.length > LIMITE_RECIENTES) estado.recientes.shift();
    estado.aciertos++;
    estado.vuelta++;
    jugador.aciertos++;

    mostrarToast((esCPU ? jugador.nombre + " jugó " : "¡Bien! ") + "«" + palabra.toUpperCase() + "»",
      esCPU ? "info" : "ok");

    estado.turno = siguienteVivo(estado.turno);
    if (estado.modo === "local") pedirRelevo();
    else iniciarRonda();
  }

  // ------------------------------------------------------------
  // CPU
  // ------------------------------------------------------------
  function programarTurnoCPU(jugador, idRonda) {
    var nivel = CPU_NIVELES[estado.dificultad] || CPU_NIVELES.normal;
    var retraso = estado.duracion * (nivel.min + Math.random() * (nivel.max - nivel.min));
    programar(function () {
      if (!estado || !estado.corriendo || estado.rondaId !== idRonda) return;
      var actual = jugadorActual();
      if (!actual.cpu) return;
      // A veces la CPU se queda en blanco y le explota la bomba
      if (Math.random() < nivel.fallo) return;
      var palabra = buscarPalabraCPU(estado.prompt);
      if (!palabra) return;
      aceptarPalabra(palabra, actual, true);
    }, retraso);
  }

  function buscarPalabraCPU(pista) {
    var total = PALABRAS.length;
    if (!total) return null;
    var inicio = Math.floor(Math.random() * total);
    // Primera pasada: palabras no muy largas (más creíbles); segunda: cualquiera
    for (var pasada = 0; pasada < 2; pasada++) {
      for (var k = 0; k < total; k++) {
        var i = inicio + k;
        if (i >= total) i -= total;
        var palabra = PALABRAS[i];
        if (pasada === 0 && palabra.length > 9) continue;
        if (!estado.usadas[palabra] && palabra.indexOf(pista) !== -1) return palabra;
      }
    }
    return null;
  }

  // ------------------------------------------------------------
  // Explosión, fin de ronda y fin de partida
  // ------------------------------------------------------------
  function explotar() {
    if (!estado || !estado.corriendo) return;
    estado.corriendo = false;
    limpiarTimers();
    estado.rondaId++;
    var idRonda = estado.rondaId;

    var jugador = jugadorActual();
    jugador.vidas = Math.max(0, jugador.vidas - 1);
    var eliminado = jugador.vidas <= 0;

    vibrar([90, 40, 140]);
    animarExplosion();
    renderJugadores();

    ui.inputPalabra.value = "";
    ui.inputPalabra.disabled = false;
    ui.inputPalabra.readOnly = true;
    ui.inputPalabra.placeholder = "💥 ¡BOOM!";
    ui.btnEnviar.disabled = true;

    var mensaje;
    if (estado.modo === "solo") {
      mensaje = eliminado ? "💥 ¡BOOM! Te quedaste sin vidas." : "💥 ¡BOOM! Pierdes una vida.";
    } else if (eliminado) {
      mensaje = "💥 ¡BOOM! " + jugador.nombre + " se queda sin vidas y queda eliminado.";
    } else {
      mensaje = "💥 ¡BOOM! " + jugador.nombre + " pierde una vida.";
    }
    ponerAviso(mensaje, "error");

    programar(function () {
      if (!estado || estado.rondaId !== idRonda) return;
      if (estado.modo === "solo") {
        if (eliminado) { terminar(null); return; }
        iniciarRonda();
        return;
      }
      if (contarVivos() <= 1) {
        terminar(jugadorVivo());
        return;
      }
      estado.turno = siguienteVivo(estado.turno);
      if (estado.modo === "local") pedirRelevo();
      else iniciarRonda();
    }, 1300);
  }

  function terminar(ganador) {
    if (!estado) return;
    estado.corriendo = false;
    estado.rondaId++;
    limpiarTimers();
    ocultarRelevo();
    ui.inputPalabra.readOnly = true;
    ui.btnEnviar.disabled = true;
    try { ui.inputPalabra.blur(); } catch (e) { /* sin foco */ }
    mostrarFin(ganador);
  }

  function mostrarFin(ganador) {
    if (!estado) return;
    ui.finStats.innerHTML = "";

    if (estado.modo === "solo" || !ganador) {
      var palabras = estado.aciertos;
      var nuevoRecord = palabras > record && palabras > 0;
      if (palabras > record) {
        record = palabras;
        guardar(CLAVE_RECORD, record);
      }
      ui.finIcono.textContent = "💥";
      ui.finTitulo.textContent = "¡Fin del juego!";
      if (nuevoRecord) ui.finSubtitulo.textContent = "🎉 ¡Nuevo récord personal!";
      else if (record > 0) ui.finSubtitulo.textContent = "Tu récord sigue en " + record + (record === 1 ? " palabra." : " palabras.");
      else ui.finSubtitulo.textContent = "Aún no tienes récord. ¡Inténtalo otra vez!";
      ui.finStats.innerHTML =
        '<div class="fin-numero">' + palabras + "</div>" +
        '<div class="fin-numero-etiqueta">' + (palabras === 1 ? "palabra" : "palabras") + "</div>";
    } else {
      var ganoHumano = !ganador.cpu;
      if (estado.modo === "cpu") {
        if (ganoHumano) {
          ui.finIcono.textContent = "🏆";
          ui.finTitulo.textContent = "¡Ganaste!";
          ui.finSubtitulo.textContent = "Eres el último en pie. ¡Bien jugado!";
        } else {
          ui.finIcono.textContent = "🤖";
          ui.finTitulo.textContent = "Gana " + ganador.nombre;
          ui.finSubtitulo.textContent = "Esta vez te superó la máquina. ¡La próxima es tuya!";
        }
      } else {
        ui.finIcono.textContent = "🏆";
        ui.finTitulo.textContent = "¡Gana " + ganador.nombre + "!";
        ui.finSubtitulo.textContent = "Último en pie. ¡Bien jugado!";
      }

      // Clasificación: primero quien gana y después el resto
      var orden = [];
      var i;
      for (i = 0; i < estado.jugadores.length; i++) {
        if (estado.jugadores[i] === ganador) orden.push(estado.jugadores[i]);
      }
      for (i = 0; i < estado.jugadores.length; i++) {
        if (estado.jugadores[i] !== ganador) orden.push(estado.jugadores[i]);
      }
      var html = "";
      for (i = 0; i < orden.length; i++) {
        var j = orden[i];
        var esGanador = j === ganador;
        html += '<div class="fila-fin' + (esGanador ? " ganador" : "") + '">' +
          '<span class="puesto">' + (esGanador ? "🏆" : "💀") + "</span>" +
          '<span class="nombre-fin">' + escaparHTML(j.nombre) + "</span>" +
          '<span class="dato-fin">' + j.aciertos + (j.aciertos === 1 ? " palabra" : " palabras") + "</span>" +
          '<span class="dato-fin">' + (esGanador ? corazones(j.vidas, false) : "Eliminado") + "</span>" +
          "</div>";
      }
      ui.finStats.innerHTML = html;
    }

    mostrarPantalla("fin");
  }

  // ------------------------------------------------------------
  // Menú y navegación
  // ------------------------------------------------------------
  function actualizarRecord() {
    if (record > 0) {
      ui.recordSolo.innerHTML = "Récord: <b>" + record + "</b> " + (record === 1 ? "palabra" : "palabras");
    } else {
      ui.recordSolo.innerHTML = "Aún no tienes récord. ¡A jugar!";
    }
  }

  function seleccionarModo(modo) {
    config.modo = modo;
    for (var i = 0; i < ui.botonesModo.length; i++) {
      var boton = ui.botonesModo[i];
      boton.className = "modo-btn" + (boton.getAttribute("data-modo") === modo ? " activo" : "");
    }
    ui.panelSolo.className = "panel" + (modo === "solo" ? "" : " oculto");
    ui.panelCpu.className = "panel" + (modo === "cpu" ? "" : " oculto");
    ui.panelLocal.className = "panel" + (modo === "local" ? "" : " oculto");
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

  function actualizarNombres() {
    for (var i = 0; i < ui.camposNombre.length; i++) {
      ui.camposNombre[i].className = "campo-nombre" + (i < config.jugadores ? "" : " oculto");
    }
  }

  function alPulsarJugar() {
    var partida;
    if (config.modo === "solo") {
      partida = {
        modo: "solo",
        dificultad: "normal",
        jugadores: [{ nombre: "Tú", cpu: false }]
      };
    } else if (config.modo === "cpu") {
      var lista = [{ nombre: "Tú", cpu: false }];
      for (var i = 1; i <= config.rivales; i++) {
        lista.push({ nombre: "CPU " + i, cpu: true });
      }
      partida = { modo: "cpu", dificultad: config.dificultad, jugadores: lista };
    } else {
      var humanos = [];
      for (var j = 1; j <= config.jugadores; j++) {
        var entrada = ui.entradasNombre[j - 1];
        var nombre = entrada ? entrada.value.replace(/^\s+|\s+$/g, "") : "";
        if (!nombre) nombre = "Jugador " + j;
        humanos.push({ nombre: nombre.substr(0, MAX_NOMBRE), cpu: false });
      }
      partida = { modo: "local", jugadores: humanos };
    }
    iniciarPartida(partida);
  }

  function alPulsarSalir() {
    if (estado) {
      var seguir = true;
      try {
        seguir = window.confirm("¿Salir de la partida? Se perderá el progreso.");
      } catch (e) { seguir = true; }
      if (!seguir) return;
    }
    irAlMenu();
  }

  function alPulsarOtra() {
    if (!ultimaPartida) { irAlMenu(); return; }
    iniciarPartida(ultimaPartida);
  }

  function irAlMenu() {
    limpiarTimers();
    if (estado) {
      estado.corriendo = false;
      estado.rondaId++;
    }
    estado = null;
    limpiarOverlays();
    ui.inputPalabra.disabled = false;
    ui.inputPalabra.readOnly = false;
    ui.btnEnviar.disabled = false;
    try { ui.inputPalabra.blur(); } catch (e) { /* sin foco */ }
    actualizarRecord();
    actualizarNombres();
    mostrarPantalla("menu");
  }

  // ------------------------------------------------------------
  // Eventos e inicio
  // ------------------------------------------------------------
  function enlazarEventos() {
    ui.selectorModo.addEventListener("click", function (evento) {
      var boton = evento.target;
      while (boton && boton !== ui.selectorModo && !boton.getAttribute("data-modo")) boton = boton.parentNode;
      if (!boton || boton === ui.selectorModo) return;
      seleccionarModo(boton.getAttribute("data-modo"));
    });

    enlazarGrupo(ui.grupoRivales, function (valor) {
      config.rivales = parseInt(valor, 10) || 1;
    });
    enlazarGrupo(ui.grupoDificultad, function (valor) {
      config.dificultad = valor;
    });
    enlazarGrupo(ui.grupoJugadores, function (valor) {
      config.jugadores = parseInt(valor, 10) || 2;
      actualizarNombres();
    });

    ui.btnJugar.addEventListener("click", alPulsarJugar);
    ui.formPalabra.addEventListener("submit", alEnviar);
    ui.btnSalir.addEventListener("click", alPulsarSalir);
    ui.btnOtra.addEventListener("click", alPulsarOtra);
    ui.btnMenu.addEventListener("click", irAlMenu);
    ui.btnListo.addEventListener("click", confirmarRelevo);
    ui.btnRelevoSalir.addEventListener("click", alPulsarSalir);

    // Tocar cualquier zona del juego (que no sea un botón) devuelve el foco al campo
    ui.pantallaJuego.addEventListener("click", function (evento) {
      if (!estado || !estado.corriendo) return;
      if (jugadorActual().cpu) return;
      var objetivo = evento.target;
      if (objetivo === ui.inputPalabra || objetivo === ui.btnEnviar) return;
      if (objetivo && objetivo.tagName === "BUTTON") return;
      enfocarEntrada();
    });
  }

  function iniciar() {
    cachearUI();
    construirPools();
    enlazarEventos();
    actualizarRecord();
    actualizarNombres();
    seleccionarModo("solo");
    mostrarPantalla("menu");
    window.setInterval(tick, 50);
  }

  // Arrancar cuando el DOM esté listo (los scripts van al final del body)
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
