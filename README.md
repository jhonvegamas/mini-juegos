# 🎮 Mini-juegos

Colección de juegos caseros que funcionan en cualquier móvil u ordenador, **sin instalar nada, sin sonido y sin conexión**. Cada juego vive en su propia carpeta y se abre con doble clic en su `index.html`; también funciona tal cual en **GitHub Pages**.

> 🌐 **Ya publicado en GitHub Pages:**
> - Portada: https://jhonvegamas.github.io/mini-juegos/
> - Juego directo: https://jhonvegamas.github.io/mini-juegos/word-bomb/
>
> En el móvil, abre el enlace del juego, elige **Amigos** y pasa el celular.

## Juegos incluidos

| Juego | Carpeta | Descripción |
| --- | --- | --- |
| 💣 **Bomba de Palabras** | [`word-bomb/`](word-bomb/) | Clon casero de Word Bomb: palabras contrarreloj con bomba. Solo, contra la CPU o **con amigos pasándose el celular** (2–6 jugadores). |

Para empezar, abre [`index.html`](index.html) (hace de portada) o directamente [`word-bomb/index.html`](word-bomb/index.html).

## 📲 Jugar todos en un solo celular

En Bomba de Palabras elige el modo **Amigos**:

1. Elige 2–6 jugadores y sus nombres.
2. Entre turno y turno aparece **«Pasa el celular a [nombre]»** con un botón **¡Listo!**.
3. Mientras el móvil viaja de mano en mano la bomba está congelada (el tiempo no corre).
4. Quien recibe el celular pulsa **¡Listo!**, ve la pista, arranca la cuenta atrás y escribe su palabra.
5. Si la bomba explota, se pierde una vida; gana el último en pie.

## 🌐 Publicar en GitHub Pages (gratis)

1. Crea un repositorio **público** en GitHub, por ejemplo `mini-juegos`.
2. Sube el **contenido** de esta carpeta a la raíz del repositorio (no la carpeta `mini-juegos` dentro de otra): deben quedar en la raíz `index.html`, `.nojekyll`, `README.md` y la carpeta `word-bomb/`.
3. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch** → rama `main`, carpeta `/ (root)` → **Save**.
4. En 1–2 minutos:
   - Portada: `https://TU-USUARIO.github.io/mini-juegos/`
   - Juego: `https://TU-USUARIO.github.io/mini-juegos/word-bomb/`

No hay que compilar nada. Más detalle (comandos de Git/GitHub CLI, etc.) en [`word-bomb/README.md`](word-bomb/README.md#-publicar-en-github-pages).

## Añadir más juegos

Crea una carpeta nueva (`mini-juegos/mi-juego/`) con su `index.html` y añade una tarjeta en `mini-juegos/index.html`.
