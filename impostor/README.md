# 🕵️ El Impostor

Juego de deducción y engaño para **3 o más jugadores (sin límite)** con **uno o varios impostores**, todo en **un solo celular**. Los tripulantes ven la palabra secreta; los impostores no. Os pasáis el móvil para ver las cartas en secreto, dais pistas, debatís, votáis y vais expulsando sospechosos hasta que un bando gane.

> 🌐 **Jugar online (GitHub Pages):** https://jhonvegamas.github.io/mini-juegos/impostor/

- **Jugadores ilimitados**: empieza con 4 y añade tantos como quieras con **＋ Añadir jugador** (mínimo 3). Para quitar a alguien, pulsa la **×** de su nombre (desaparece con 3 jugadores).
- **Varios impostores**: elige cuántos con los botones **− / +**. El máximo es `(jugadores − 1) / 2` para que siempre haya más tripulantes que impostores al empezar (con 4 jugadores, 1; con 5, hasta 2; con 7, hasta 3; con 9, hasta 4…).
- **Sin conexión, sin bots y sin sonido**: todos los jugadores son personas; no se reproduce ningún audio. La única petición externa es la fuente Poppins de Google Fonts (si no hay conexión, se usa la sans del sistema).
- **Privacidad entre cartas**: la carta solo se muestra tras pulsar **¡Listo!** y se limpia de la pantalla al ocultarla; la pantalla de relevo no contiene ningún dato de la carta anterior.
- **Diseño**: estilo *glass* pastel inspirado en [quest-app](https://jhonvegamas.github.io/quest-app/): fondo degradado cian → cielo → índigo, círculos de color difuminados, tarjetas de cristal con desenfoque, Poppins, textos slate, acentos cian y botones redondeados con sombra suave.

## ▶️ Cómo se juega

### 1. Configurar la partida

1. **Jugadores**: escribe sus nombres (si dejas uno vacío se usa «Jugador N») y añade o quita los que quieras. Mínimo 3.
2. **Impostores**: pulsa **− / +** para elegir cuántos hay. La app no deja pasar del máximo permitido.
3. Pulsa **¡Jugar!**.

### 2. Reparto secreto

Para cada jugador, en orden:

1. Aparece **«Pasa el celular a [nombre]»**. Esa persona pulsa **¡Listo!**.
2. Ve su carta en secreto:
   - **Tripulantes**: ven la palabra secreta y la categoría.
   - **Cada impostor**: ve que es impostor, cuántos impostores hay en total y la categoría, pero **no la palabra** ni quiénes son los otros impostores.
3. Pulsa **Ocultar y pasar** y el móvil pasa al siguiente. La carta desaparece de la pantalla.

### 3. Pistas y debate

Cuando todos han visto su carta, la app muestra el **orden de turno** entre los jugadores que siguen en pie, con un resumen de la partida («5 jugadores · 2 impostores entre vosotros»). Cada jugador dice en voz alta una pista relacionada con la palabra. No vale decir la palabra ni repetir la de otro.

### 4. Votación y rondas

1. Tocad a un sospechoso y confirmad con **Expulsar a [nombre]** (así nadie es acusado sin querer).
2. Se revela su papel:
   - **Si era impostor**: si quedan más impostores, la partida continúa. Aparece un resultado parcial con quién ha caído y el recuento («Quedan 1 impostor y 3 tripulantes»), sin revelar la palabra. Se sigue con **Siguiente ronda** (nueva vuelta de pistas solo con los jugadores en pie) o se termina con **Terminar partida**.
   - **Si era tripulante**: la partida continúa mientras los impostores sigan siendo menos que los tripulantes; si ya son tantos como ellos, **ganan los impostores**.
3. **Fin de la partida**:
   - **Ganan los tripulantes** si expulsan a todos los impostores.
   - **Ganan los impostores** si llegan a ser tantos como los tripulantes.
   - Al final se revelan la palabra secreta, la categoría y **todos los impostores**. **Jugar otra vez** reparte una palabra nueva y vuelve a sortear los impostores con los mismos jugadores y la misma cantidad; **Cambiar jugadores** vuelve al menú.

### Ejemplos

| Jugadores | Impostores | Qué puede pasar |
| --- | --- | --- |
| 3 | 1 | Quien acierte a la primera gana: si expulsan al impostor, ganan los tripulantes; si expulsan a un tripulante, los impostores quedan 1 contra 1 y ganan. |
| 4 | 1 | Si fallan una vez quedan 3 (2 tripulantes y 1 impostor) y siguen; una segunda fallo deja 1 contra 1 y ganan los impostores. |
| 5 | 2 | Si expulsan a un impostor quedan 4 (3 tripulantes y 1 impostor) y sigue la partida; si expulsan a un tripulante a la primera, los impostores ya son 2 contra 2 y ganan. |
| 12 | 3 | Partida más larga: hay que expulsar a los 3 impostores entre rondas de pistas y votaciones. |

## 📁 Estructura

```
impostor/
├── index.html      Pantallas: menú, relevo, carta, pistas, votación y resultado
├── estilos.css     Diseño responsive, cristal, animaciones y modo compacto
├── juego.js        Lógica: jugadores ilimitados, impostores, sorteo, rondas y resultado
├── palabras.js     Categorías y palabras (18 categorías, ~330 palabras)
└── README.md
```

### Añadir o cambiar palabras

Todo está en `palabras.js`, en `window.IMPOSTOR_DATOS.categorias`: cada categoría tiene un `nombre` y una lista `palabras`. La app sortea una categoría y una palabra al azar (sin repetir la última palabra). Para añadir una categoría nueva basta con copiar el formato:

```js
{
  nombre: "Mi categoría",
  palabras: ["Palabra 1", "Palabra 2", "Palabra 3"]
}
```

Se recomienda evitar palabras repetidas en varias categorías y usar palabras conocidas por el grupo.

## 🌐 Publicar en GitHub Pages

Es una web 100 % estática con rutas relativas, así que funciona en cualquier subcarpeta. Los pasos completos (crear repo, subir la carpeta `mini-juegos`, activar Pages en *Settings → Pages → Deploy from a branch → main / (root)*) están en el [README principal](../README.md) y en el de [Bomba de Palabras](../word-bomb/README.md#-publicar-en-github-pages).

## 🌐 Compatibilidad

Pensado para navegadores modernos en móvil y escritorio: Chrome / Edge / Opera / Samsung Internet, Safari (iOS, iPadOS y macOS) y Firefox. La lógica es JavaScript ES5 sin dependencias; los campos usan 16 px para evitar el zoom automático de iOS. `backdrop-filter` es un efecto decorativo: si el navegador no lo soporta, las tarjetas mantienen un fondo claro legible. Con muchos jugadores las listas simplemente hacen scroll vertical.

## ⚖️ Aviso

Proyecto personal y educativo. El juego del impostor (todos con una palabra secreta menos los impostores) es un formato de fiesta clásico; este proyecto es una implementación propia e independiente, sin recursos de terceros. El estilo visual se inspira en [quest-app](https://jhonvegamas.github.io/quest-app/) de jhonvega.
