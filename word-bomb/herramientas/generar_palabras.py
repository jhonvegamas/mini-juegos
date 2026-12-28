#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Genera ..\\palabras.js para Bomba de Palabras.

El diccionario se construye a partir de varias listas públicas de español:
  - Frecuencia de palabras en subtítulos (hermitdave/FrequencyWords, MIT).
  - Lemas del diccionario RAE recopilados en varios repos de GitHub.
  - Conjugaciones y formas verbales de fvillena/palabras-diccionario-rae-completo.

Qué hace:
  1. Descarga las fuentes (o usa la caché local).
  2. Normaliza las palabras: minúsculas, sin tildes y con la Ñ como N
     (igual que Word Bomb en español).
  3. Añade plurales y femeninos habituales generados desde los lemas.
  4. Calcula, para cada letra (2, 3 y 4 letras), cuántas palabras la contienen
     y cuántas de las 10.000 palabras más frecuentes la contienen.
  5. Escribe palabras.js con el diccionario y las tablas de recuento.

Uso:  python herramientas/generar_palabras.py
"""

import collections
import io
import json
import os
import re
import sys
import tempfile
import unicodedata
import urllib.request

if hasattr(sys.stdout, "buffer"):
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.normpath(os.path.join(AQUI, "..", "palabras.js"))
CACHE = os.path.join(tempfile.gettempdir(), "bomba-palabras-fuentes")

FUENTES = collections.OrderedDict([
    ("frecuencia.txt", "https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/es/es_50k.txt"),
    ("fvillena.txt", "https://raw.githubusercontent.com/fvillena/palabras-diccionario-rae-completo/master/diccionario-rae-completo.txt"),
    ("david.txt", "https://raw.githubusercontent.com/davidlorenzana/spanish_lexicon/main/word_list.txt"),
    ("studentenherz.txt", "https://raw.githubusercontent.com/studentenherz/spanish-wordlist/master/es_all_no_tilde.txt"),
    ("carames.txt", "https://raw.githubusercontent.com/GabrielCarames/spanish-word-list/main/words-list.txt"),
])

# Niveles de dificultad de las pistas (deben coincidir con NIVELES de juego.js).
#   hasta: la vuelta (palabras acertadas) a partir de la cual se pasa al siguiente nivel
#   cN: mínimo de apariciones en las 10.000 palabras más frecuentes (pistas de N letras)
#   tN: mínimo de palabras del diccionario que contienen la pista
#   p4: probabilidad de que la pista sea de 4 letras
NIVELES = [
    {"hasta": 6,        "c2": 100, "t2": 900, "c3": 40, "t3": 300, "c4": 0, "t4": 0,  "p4": 0.0},
    {"hasta": 14,       "c2": 60,  "t2": 500, "c3": 20, "t3": 180, "c4": 0, "t4": 0,  "p4": 0.0},
    {"hasta": 26,       "c2": 30,  "t2": 300, "c3": 10, "t3": 100, "c4": 0, "t4": 0,  "p4": 0.0},
    {"hasta": 42,       "c2": 18,  "t2": 230, "c3": 5,  "t3": 65,  "c4": 8, "t4": 120, "p4": 0.10},
    {"hasta": 10 ** 9,  "c2": 10,  "t2": 180, "c3": 3,  "t3": 45,  "c4": 5, "t4": 80,  "p4": 0.15},
]

TOPE_FRECUENCIA_COMUN = 10000
LARGO_MAX = 14
LARGO_MIN = 2


def descargar(nombre, url):
    os.makedirs(CACHE, exist_ok=True)
    ruta = os.path.join(CACHE, nombre)
    if not os.path.exists(ruta) or os.path.getsize(ruta) == 0:
        print("  descargando", nombre, "...")
        peticion = urllib.request.Request(url, headers={"User-Agent": "bomba-de-palabras/1.0"})
        with urllib.request.urlopen(peticion, timeout=120) as respuesta:
            datos = respuesta.read()
        with open(ruta, "wb") as archivo:
            archivo.write(datos)
    return ruta


def normalizar(texto):
    texto = texto.strip().lower()
    texto = unicodedata.normalize("NFD", texto)
    texto = "".join(c for c in texto if not unicodedata.combining(c))
    return texto


def leer_texto(ruta):
    with open(ruta, "rb") as archivo:
        datos = archivo.read()
    try:
        return datos.decode("utf-8-sig")
    except UnicodeDecodeError:
        return datos.decode("latin-1")


def cargar_palabras(ruta, es_frecuencia=False, separador_coma=False):
    texto = leer_texto(ruta)
    salida = set()
    for linea in texto.splitlines():
        if es_frecuencia:
            partes = linea.split()
            candidatos = partes[:1]
        elif separador_coma:
            candidatos = linea.split(",")
        else:
            candidatos = [linea]
        for candidato in candidatos:
            palabra = normalizar(candidato)
            if re.fullmatch(r"[a-z]{%d,%d}" % (LARGO_MIN, 16), palabra):
                salida.add(palabra)
    return salida


CLITICO = re.compile(r"(ar|er|ir)(se|me|te|nos|le|lo|la|los|las|les)$")


def variantes_genero(palabra):
    """Femeninos habituales: perro->perra, trabajador->trabajadora, francés->francesa..."""
    salida = set()
    if len(palabra) < 4 or CLITICO.search(palabra):
        return salida
    if palabra.endswith("o"):
        salida.add(palabra[:-1] + "a")
    elif palabra.endswith("os"):
        salida.add(palabra[:-2] + "as")
    elif palabra.endswith("or"):
        salida.add(palabra + "a")
    elif palabra.endswith("es") and len(palabra) >= 5 and not palabra.endswith("ies"):
        salida.add(palabra[:-2] + "esa")
    elif palabra.endswith("an"):
        salida.add(palabra + "a")
    elif palabra.endswith("on"):
        salida.add(palabra + "a")
    elif palabra.endswith("in"):
        salida.add(palabra + "a")
    elif palabra.endswith("ol"):
        salida.add(palabra[:-2] + "ola")
    return salida


def plurales(palabra):
    """Plurales habituales: casa->casas, examen->examenes, feliz->felices, rey->reyes..."""
    if len(palabra) < 2:
        return []
    if palabra.endswith(("ar", "er", "ir")):          # infinitivos
        return []
    if palabra.endswith(("ando", "iendo", "ndo")):     # gerundios
        return []
    if CLITICO.search(palabra):                        # dárselo, irse...
        return []
    if palabra.endswith("z"):
        return [palabra[:-1] + "ces"]
    if palabra.endswith(("a", "e", "o")):
        return [palabra + "s"]
    if palabra.endswith(("i", "u")):
        return [palabra + "s", palabra + "es"]         # rubí -> rubis/rubies
    return [palabra + "es"]                            # consonante, s, x, y


def main():
    print("1) Cargando fuentes...")
    rutas = {}
    for nombre, url in FUENTES.items():
        try:
            rutas[nombre] = descargar(nombre, url)
        except Exception as error:  # sin red: se usa la caché si existe
            ruta = os.path.join(CACHE, nombre)
            if not os.path.exists(ruta):
                raise SystemExit("No se pudo descargar %s y no está en caché: %s" % (nombre, error))
            rutas[nombre] = ruta

    frecuencia = cargar_palabras(rutas["frecuencia.txt"], es_frecuencia=True)
    fvillena = cargar_palabras(rutas["fvillena.txt"])
    lemas = set()
    lemas |= cargar_palabras(rutas["david.txt"])
    lemas |= cargar_palabras(rutas["studentenherz.txt"])
    lemas |= cargar_palabras(rutas["carames.txt"], separador_coma=True)

    # Palabras más frecuentes (para valorar si una pista es "humana").
    comunes = set()
    for linea in leer_texto(rutas["frecuencia.txt"]).splitlines()[:TOPE_FRECUENCIA_COMUN]:
        partes = linea.split()
        if partes:
            palabra = normalizar(partes[0])
            if re.fullmatch(r"[a-z]+", palabra):
                comunes.add(palabra)

    print("   frecuencia=%d  fvillena=%d  lemas=%d" % (len(frecuencia), len(fvillena), len(lemas)))

    # 2) Variantes generadas solo desde los lemas "limpios" (sin conjugaciones).
    generadas = set(lemas)
    for palabra in list(lemas):
        generadas |= variantes_genero(palabra)
    extra = set()
    for palabra in list(generadas):
        extra.update(plurales(palabra))
    generadas |= extra

    base = frecuencia | fvillena | lemas
    palabras = sorted(w for w in (base | generadas) if LARGO_MIN <= len(w) <= LARGO_MAX)
    conjunto = set(palabras)
    print("2) Diccionario final: %d palabras (%d añadidas por plural/femenino)"
          % (len(palabras), len(conjunto - base)))

    # 3) Recuentos de pistas.
    print("3) Calculando recuentos de pistas...")
    total = {2: collections.Counter(), 3: collections.Counter(), 4: collections.Counter()}
    comun = {2: collections.Counter(), 3: collections.Counter(), 4: collections.Counter()}
    for palabra in palabras:
        es_comun = palabra in comunes
        for largo in (2, 3, 4):
            if len(palabra) < largo:
                continue
            piezas = {palabra[i:i + largo] for i in range(len(palabra) - largo + 1)}
            total[largo].update(piezas)
            if es_comun:
                comun[largo].update(piezas)

    # 4) Nos quedamos solo con las pistas que pueden salir en algún nivel.
    ultimo = NIVELES[-1]
    minimos = {2: (ultimo["c2"], ultimo["t2"]), 3: (ultimo["c3"], ultimo["t3"]), 4: (ultimo["c4"], ultimo["t4"])}
    conteos = {}
    comunes_json = {}
    for largo in (2, 3, 4):
        min_comun, min_total = minimos[largo]
        claves = [k for k in total[largo] if total[largo][k] >= min_total and comun[largo].get(k, 0) >= min_comun]
        claves.sort()
        conteos[str(largo)] = {k: total[largo][k] for k in claves}
        comunes_json[str(largo)] = {k: comun[largo].get(k, 0) for k in claves}

    print("4) Pistas por nivel:")
    for indice, nivel in enumerate(NIVELES):
        tamanos = []
        for largo, (ck, tk) in ((2, ("c2", "t2")), (3, ("c3", "t3")), (4, ("c4", "t4"))):
            if nivel[tk] <= 0:
                tamanos.append(0)
                continue
            n = sum(1 for k in conteos[str(largo)]
                    if comunes_json[str(largo)][k] >= nivel[ck] and conteos[str(largo)][k] >= nivel[tk])
            tamanos.append(n)
        print("   nivel %d (hasta vuelta %s): %d pistas de 2, %d de 3, %d de 4 letras"
              % (indice + 1, nivel["hasta"], tamanos[0], tamanos[1], tamanos[2]))

    # 5) Escribir palabras.js
    print("5) Escribiendo", SALIDA)
    datos = collections.OrderedDict([
        ("palabras", " ".join(palabras)),
        ("conteos", conteos),
        ("comunes", comunes_json),
    ])
    with open(SALIDA, "w", encoding="utf-8", newline="\n") as archivo:
        archivo.write("/* Generado por herramientas/generar_palabras.py. No editar a mano. */\n")
        archivo.write("window.WB_DATOS = ")
        json.dump(datos, archivo, ensure_ascii=True, separators=(",", ":"))
        archivo.write(";\n")
    print("   %.2f MB escritos." % (os.path.getsize(SALIDA) / (1024.0 * 1024.0)))


if __name__ == "__main__":
    main()
