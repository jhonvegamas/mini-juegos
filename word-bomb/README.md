# 💣 Bomba de Palabras

Clon casero e independiente de [Word Bomb](https://wordbomb.io/): el mismo concepto de juego de palabras contrarreloj con bomba, pero con **código, diseño y diccionario propios**, sin descargar nada de wordbomb.io.

> 🌐 **Jugar online (GitHub Pages):** https://jhonvegamas.github.io/mini-juegos/word-bomb/  
> En el móvil, elige **Versus** para jugar entre varios pasando el celular.

- **Sin conexión**: funciona abriendo `index.html` con doble clic (`file://`), sin servidor ni instalación. En GitHub Pages funciona igual.
- **Sin dependencias, sin sonido y sin bots**: solo HTML, CSS y JavaScript "de toda la vida". La única petición externa es la fuente Poppins de Google Fonts (si no hay conexión, se usa la sans del sistema).
- **Móvil y ordenador**: diseño adaptable, botones táctiles, teclado virtual y físico.
- **Pasar el celular**: el modo **Versus** está pensado para jugar entre 2 y 6 personas con un solo móvil, pasándolo de mano en mano. No hay CPUs ni bots.
- **Diseño**: estilo *glass* pastel inspirado en [quest-app](https://jhonvegamas.github.io/quest-app/): fondo degradado cian → cielo → índigo, círculos de color difuminados y flotantes, tarjetas de cristal con desenfoque, tipografía Poppins, textos en tonos slate, acentos cian y botones redondeados con sombra suave.

## ▶️ Cómo jugar

Abre `index.html` en el navegador. También puedes servirlo en local:

```bash
cd mini-juegos/word-bomb
python -m http.server 8080
# y entra en http://localhost:8080
```

### Modos

| Modo | Jugadores | Qué hace |
| --- | --- | --- |
| 🎯 **Solo** | Tú | Entrenamiento con 3 vidas para superar tu récord (se guarda en el navegador). |
| 👥 **Versus** | 2–6 jugadores | **Pasa el celular**: todos juegan por turnos en el mismo dispositivo. Sin bots. |

### 📲 Cómo funciona "pasar el celular" (modo Versus)

1. Elige número de jugadores (2–6) y, si quieres, sus nombres.
2. Al empezar y **después de cada turno o explosión** aparece una pantalla que dice **«Pasa el celular a [nombre]»** con un botón grande **¡Listo!**.
3. Mientras se pasa el móvil, **la bomba está congelada**: el tiempo no corre, el teclado está cerrado y no se ve la pista del siguiente turno.
4. Cuando le toca, el jugador pulsa **¡Listo!** (sin prisa): aparece la pista, arranca la cuenta atrás y se abre el teclado.
5. Escribe su palabra y pulsa **Enviar** (o Enter). Si acierta, pasa el celular al siguiente; si la bomba explota, pierde una vida y se pasa al siguiente.

Así nadie pierde segundos valiosos mientras el teléfono viaja de mano en mano. En el menú, el modo Versus lo resume: *«Un solo dispositivo, sin bots: os pasáis el móvil y la bomba arranca cuando el siguiente pulsa ¡Listo!»*.

### Reglas (las mismas ideas que el original)

- En cada turno aparece una pista de **2, 3 o 4 letras**. Hay que escribir una palabra del diccionario que **contenga** esas letras (en orden y seguidas).
- Da igual escribir con mayúsculas, minúsculas o tildes: se normaliza todo. La **Ñ cuenta como N**.
- Cada palabra solo se puede usar **una vez por partida**. Si fallas (no contiene la pista, no existe o ya la usaste), el tiempo sigue corriendo.
- La mecha empieza en **11 s** y se acorta **0,5 s cada 4 aciertos**. Suelo: 6 s; a partir de 100 aciertos, 5 s; a partir de 300, 4 s.
- Si la bomba explota, el que la tiene **pierde una vida** (empieza con 3). Sin vidas queda eliminado; gana el último en pie.
- La dificultad sube con los aciertos: al principio salen pistas muy comunes; más adelante aparecen pistas de 3 y 4 letras menos frecuentes. Una pista nunca se repite en las últimas 16 y siempre deja al menos 3 palabras sin usar.

### Detalles que quizá te interesen

- **Sin sonido**: el juego no reproduce ningún audio (ni música, ni efectos, ni voces). No hay botón de silencio porque no hay nada que silenciar.
- **Vibración**: solo en móviles compatibles (Android), al fallar o al explotar. No afecta al audio del teléfono.
- **Récord**: solo en modo Solo; se guarda en `localStorage` (si el navegador no lo permite, simplemente no se guarda).
- **Teclado**: `Enter` o el botón **Enviar** para probar la palabra. En modo Versus el teclado se cierra durante el relevo y se vuelve a abrir al pulsar **¡Listo!**.
- **Nombres**: se escapan al pintarlos (puedes poner `Eva <3` sin romper nada). Si dejas un nombre vacío se usa «Jugador N».

### Lo que NO trae (respecto a wordbomb.io)

Es una versión deliberadamente sencilla y local: no hay multijugador online, ni bots/CPUs, ni cuentas, ni chat, ni rangos, ni cosméticos, ni los demás modos de juego (Chain Word, Letter Link, Trivia, etc.), ni los 34 idiomas (solo español), ni el "Heart Gain Alphabet". Tampoco se ha usado ningún recurso, código, sonido ni diccionario de wordbomb.io.

## 📁 Estructura

```
word-bomb/
├── index.html                  Estructura de las pantallas (menú, juego, fin, relevo)
├── estilos.css                 Todo el diseño responsive y las animaciones
├── juego.js                    Lógica: turnos, bomba, pistas, relevo, récord
├── palabras.js                 Diccionario + tablas de pistas (generado, ~2,7 MB)
├── README.md
└── herramientas/
    └── generar_palabras.py     Script que descarga las fuentes y genera palabras.js
```

`index.html`, `estilos.css` y `juego.js` son los únicos archivos que hay que tocar para cambiar el juego. `palabras.js` es datos.

## 🧠 El diccionario

- **278.544 palabras** en español, normalizadas a `a–z` (sin tildes, Ñ→N), de 2 a 14 letras.
- Incluye lemas, conjugaciones y formas habituales; además se generan **plurales** (`casa→casas`, `examen→examenes`, `feliz→felices`, `rey→reyes`…) y **femeninos** (`perro→perra`, `trabajador→trabajadora`, `francés→francesa`…) a partir de los lemas.
- Las pistas se calculan con dos datos por cada 2/3/4-grama: cuántas palabras del diccionario lo contienen y cuántas de las 10.000 palabras más frecuentes lo contienen. Así se evitan pistas imposibles al principio y se dosifica la dificultad.
- **Limitación lógica**: al ser una lista finita, palabras muy raras o técnicas pueden no estar (por ejemplo, `electroencefalografista`). Si falta alguna palabra muy normal, se puede añadir al generador o al diccionario.

### Fuentes usadas por el generador

Todas se descargan de GitHub la primera vez y se guardan en la carpeta temporal del sistema:

- [hermitdave/FrequencyWords](https://github.com/hermitdave/FrequencyWords) (`es_50k.txt`, licencia MIT): frecuencias y palabras más comunes.
- [fvillena/palabras-diccionario-rae-completo](https://github.com/fvillena/palabras-diccionario-rae-completo): palabras y conjugaciones.
- [davidlorenzana/spanish_lexicon](https://github.com/davidlorenzana/spanish_lexicon): lemas con formas masculinas y femeninas.
- [studentenherz/spanish-wordlist](https://github.com/studentenherz/spanish-wordlist): lemas del diccionario RAE.
- [GabrielCarames/spanish-word-list](https://github.com/GabrielCarames/spanish-word-list): lemas y conjugaciones.

Los listados derivados de la RAE pertenecen a sus autores y repositorios; revisa sus condiciones si vas a redistribuir el diccionario comercialmente.

### Regenerar `palabras.js`

```bash
cd mini-juegos/word-bomb
python herramientas/generar_palabras.py
```

Requiere Python 3.8+ (solo librería estándar) y conexión la primera vez. Los niveles de dificultad (`NIVELES`) están duplicados a propósito en `herramientas/generar_palabras.py` y en `juego.js`: si cambias los umbrales en uno, cámbialos también en el otro.

## 🌐 Publicar en GitHub Pages

Sí, funciona tal cual: es una web 100 % estática, sin build, y todos los enlaces y recursos son **relativos**, así que funciona en cualquier subcarpeta (`https://TU-USUARIO.github.io/NOMBRE-REPO/...`).

1. Crea un repositorio **público** en GitHub (por ejemplo `mini-juegos`).
2. Sube el **contenido** de la carpeta `mini-juegos` a la **raíz** del repositorio:
   `index.html`, `.nojekyll`, `README.md`, `word-bomb/` e `impostor/`. El `index.html` debe quedar en la raíz del repo (no dentro de otra carpeta).
   - Con Git:
     ```bash
     cd mini-juegos
     git init
     git add .
     git commit -m "Mini-juegos: Bomba de Palabras y El Impostor"
     git branch -M main
     git remote add origin https://github.com/TU-USUARIO/mini-juegos.git
     git push -u origin main
     ```
   - O con GitHub CLI:
     ```bash
     cd mini-juegos
     gh repo create TU-USUARIO/mini-juegos --public --source=. --remote=origin --push
     ```
3. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch**; elige rama `main` y carpeta `/ (root)`; pulsa **Save**.
4. En 1–2 minutos estarán disponibles:
   - Portada: `https://TU-USUARIO.github.io/mini-juegos/`
   - Bomba de Palabras: `https://TU-USUARIO.github.io/mini-juegos/word-bomb/`
   - El Impostor: `https://TU-USUARIO.github.io/mini-juegos/impostor/`
5. Comparte el enlace del juego. En el móvil solo hay que abrirlo en el navegador y elegir **Versus** para jugar pasando el celular.

Notas:

- El archivo `.nojekyll` evita que GitHub Pages procese la carpeta con Jekyll; no es obligatorio, pero evita sorpresas.
- HTTPS y gzip/brotli los pone GitHub Pages automáticamente (`palabras.js` pasa de ~2,8 MB a ~0,7 MB comprimido).
- Si cambias el nombre del repositorio, los enlaces siguen funcionando porque no hay rutas absolutas.

## 🌐 Compatibilidad

Probado en Chrome (escritorio y móvil emulado) y pensado para navegadores modernos:

- Chrome / Edge / Opera / Samsung Internet (Android y escritorio)
- Safari (iOS, iPadOS y macOS)
- Firefox (Android y escritorio)

Usa JavaScript ES5 en la lógica del juego, `String.prototype.normalize` con alternativa manual, CSS con variables y grid (más `backdrop-filter` para el cristal, con fondos legibles si el navegador no lo soporta), y tamaños de letra de 16 px en los campos para evitar el zoom automático de iOS. No usa WebAudio ni etiquetas de audio. Si un navegador es muy antiguo (por ejemplo, Internet Explorer 11), el juego no está soportado.

## ⚖️ Aviso

Proyecto personal, educativo y sin ánimo de lucro. **Word Bomb** es el nombre del juego original de sus autores; este proyecto no está afiliado ni patrocinado por ellos y no reutiliza su código, arte, sonidos ni diccionario. El estilo visual se inspira en el proyecto [quest-app](https://jhonvegamas.github.io/quest-app/) de jhonvega.
