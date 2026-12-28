# 🎮 Mini-juegos

Colección de juegos caseros que funcionan en cualquier móvil u ordenador, **sin instalar nada, sin sonido, sin bots y sin conexión**. Cada juego vive en su propia carpeta y se abre con doble clic en su `index.html`; también funciona tal cual en **GitHub Pages**.

> 🌐 **Ya publicado en GitHub Pages:**
> - Portada: https://jhonvegamas.github.io/mini-juegos/
> - 💣 Bomba de Palabras: https://jhonvegamas.github.io/mini-juegos/word-bomb/
> - 🕵️ El Impostor: https://jhonvegamas.github.io/mini-juegos/impostor/
> - 🍺 ¿Quién quiere ser el Borracho? (juego de quest-app, **enlace externo**): https://jhonvegamas.github.io/quest-app/
>
> En el móvil, abre el juego y pasa el celular a quien toque. No hay bots: siempre se juega solo o con personas.

## Juegos incluidos

| Juego | Carpeta | Jugadores | Descripción |
| --- | --- | --- | --- |
| 💣 **Bomba de Palabras** | [`word-bomb/`](word-bomb/) | Solo o Versus (2–6) | Palabras contrarreloj: escribe una palabra que contenga las letras antes de que estalle la bomba. |
| 🕵️ **El Impostor** | [`impostor/`](impostor/) | 3 o más, **sin límite**; **varios impostores** | Todos ven la palabra secreta menos los impostores. Pasad el celular, dad pistas, debatid y expulsadlos antes de que sean mayoría. |
| 🍺 **¿Quién quiere ser el Borracho?** | *enlace externo* → [quest-app](https://jhonvegamas.github.io/quest-app/) | — | Juego original de quest-app: preguntas tipo millonario, shots y comodines. **Solo se enlaza**, su código no está copiado en este repositorio. |

Para empezar, abre [`index.html`](index.html) (hace de portada) o entra directamente en la carpeta de cada juego.

## 🎨 Diseño

Los HTML propios (portada y los dos juegos) comparten el estilo *glass* pastel inspirado en [quest-app](https://jhonvegamas.github.io/quest-app/):

- Fondo degradado `cian → cielo → índigo` con tres círculos de color (rosa, cian, amarillo) difuminados y flotando.
- Tarjetas de cristal (`backdrop-filter: blur`, fondo blanco translúcido, borde blanco y sombra suave).
- Tipografía **Poppins** (Google Fonts; si no hay conexión se usa la sans del sistema) y textos en tonos slate.
- Títulos grandes con emoji y palabra destacada en cian; botones redondeados (24 px) con sombra suave y `hover: scale`.
- Botón principal del menú en blanco (como el «¡COMENZAR!» de quest-app) y acciones de juego en degradado cian → azul; verde para aciertos/victorias y rojo para avisos.

## 📲 Jugar todos en un solo celular

- **Bomba de Palabras → Versus**: entre turno y turno aparece «Pasa el celular a [nombre]» con **¡Listo!**; mientras tanto la bomba está congelada. Cuando el siguiente pulsa ¡Listo!, ve la pista, arranca el tiempo y se abre el teclado.
- **El Impostor**: añade los jugadores que queráis (sin límite, mínimo 3) y elegid cuántos impostores hay. Cada jugador pulsa **¡Listo!**, mira su carta en secreto y pulsa **Ocultar y pasar**. Al terminar el reparto se juega por rondas: pistas → votación → expulsión → (si sigue la partida) nueva ronda de pistas con los jugadores en pie. Ganan los tripulantes si expulsan a todos los impostores; ganan los impostores si llegan a ser tantos como los tripulantes.

## 🌐 Publicar en GitHub Pages

1. Crea un repositorio **público** en GitHub, por ejemplo `mini-juegos`.
2. Sube el **contenido** de esta carpeta a la raíz del repositorio (no la carpeta `mini-juegos` dentro de otra): deben quedar en la raíz `index.html`, `.nojekyll`, `README.md`, `word-bomb/` e `impostor/`.
3. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch** → rama `main`, carpeta `/ (root)` → **Save**.
4. En 1–2 minutos estarán online la portada y los dos juegos en `https://TU-USUARIO.github.io/mini-juegos/`. La tarjeta de quest-app es un enlace externo a su propia web.

No hay que compilar nada. Más detalle (comandos de Git/GitHub CLI, etc.) en [`word-bomb/README.md`](word-bomb/README.md#-publicar-en-github-pages).

## Añadir más juegos

Crea una carpeta nueva (`mini-juegos/mi-juego/`) con su `index.html` y añade una tarjeta en `mini-juegos/index.html` siguiendo el estilo de las existentes. Para juegos externos, usa una tarjeta como la de quest-app: un enlace con `target="_blank"` y `rel="noopener noreferrer"`.
