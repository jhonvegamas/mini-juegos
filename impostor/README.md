# 🕵️ El Impostor

Juego de deducción y engaño para **3 a 8 jugadores con un solo celular**. Todos ven la palabra secreta… menos uno: el impostor. Os pasáis el móvil para ver las cartas en secreto, dais pistas, debatís y votáis a un sospechoso.

> 🌐 **Jugar online (GitHub Pages):** https://jhonvegamas.github.io/mini-juegos/impostor/

- **Sin conexión**: funciona abriendo `index.html` con doble clic (`file://`).
- **Sin bots y sin sonido**: todos los jugadores son personas; no se reproduce ningún audio. La única petición externa es la fuente Poppins de Google Fonts (si no hay conexión, se usa la sans del sistema).
- **Un solo dispositivo**: el móvil se pasa de mano en mano. La carta solo se muestra después de pulsar **¡Listo!**, la pantalla del relevo no contiene ningún dato de la carta anterior y el reparto se limpia en cuanto se oculta.
- **Diseño**: estilo *glass* pastel inspirado en [quest-app](https://jhonvegamas.github.io/quest-app/): fondo degradado cian → cielo → índigo, círculos de color difuminados, tarjetas de cristal con desenfoque, Poppins, textos slate, acentos cian y botones redondeados con sombra suave.

## ▶️ Cómo se juega

1. Elegid de **3 a 8 jugadores** y, si queréis, poned vuestros nombres.
2. **Reparto**: aparece «Pasa el celular a [nombre]». Esa persona pulsa **¡Listo!** y ve su carta en secreto:
   - **Tripulantes**: ven la palabra secreta y la categoría.
   - **Impostor**: solo ve que lo es y la categoría; no sabe cuál es la palabra.
3. Al ocultar la carta se pasa al siguiente jugador (nadie más ve la pantalla).
4. **Pistas**: cuando todos han visto su carta, la app muestra el orden de turno. Cada jugador dice en voz alta una pista relacionada con la palabra. No vale decir la palabra ni repetir la pista de otro.
5. **Debate** (en persona): ¿quién ha dado una pista demasiado rara, demasiado vaga o que no encaja?
6. **Votación**: elegid en el móvil al jugador más sospechoso. Primero se selecciona y luego se confirma con **Expulsar a [nombre]** (así no se acusa a nadie sin querer).
7. **Resultado**:
   - Si el expulsado era el impostor → **¡Atrapasteis al impostor!** (ganan los tripulantes).
   - Si no → **¡Ganó el impostor!** y se revela quién era y cuál era la palabra.
8. **Jugar otra vez** reparte una palabra e impostor nuevos con los mismos jugadores; **Cambiar jugadores** vuelve al menú.

Consejo para el impostor: escuchad las primeras pistas antes de hablar, improvisad con la categoría y tratad de adivinar la palabra.

## 📁 Estructura

```
impostor/
├── index.html      Pantallas: menú, relevo, carta, pistas, votación y resultado
├── estilos.css     Diseño responsive, cristal, animaciones y modo compacto
├── juego.js        Lógica: sorteo, reparto, pistas, votación y resultado
├── palabras.js     Categorías y palabras (18 categorías, ~330 palabras)
└── README.md
```

### Añadir o cambiar palabras

Todo está en `palabras.js`, en `window.IMPOSTOR_DATOS.categorias`: cada categoría tiene un `nombre` y una lista `palabras`. La app sortea una categoría y una palabra al azar (sin repetir la última palabra) y sortea también al impostor. Para añadir una categoría nueva basta con copiar el formato:

```js
{
  nombre: "Mi categoría",
  palabras: ["Palabra 1", "Palabra 2", "Palabra 3"]
}
```

Se recomienda evitar palabras que se repitan en varias categorías y usar palabras conocidas por el grupo.

## 🌐 Publicar en GitHub Pages

Es una web 100 % estática con rutas relativas, así que funciona en cualquier subcarpeta. Los pasos completos (crear repo, subir la carpeta `mini-juegos`, activar Pages en *Settings → Pages → Deploy from a branch → main / (root)*) están en el [README principal](../README.md) y en el de [Bomba de Palabras](../word-bomb/README.md#-publicar-en-github-pages).

## 🌐 Compatibilidad

Pensado para navegadores modernos en móvil y escritorio: Chrome / Edge / Opera / Samsung Internet, Safari (iOS, iPadOS y macOS) y Firefox. La lógica es JavaScript ES5 sin dependencias; los campos usan 16 px para evitar el zoom automático de iOS. `backdrop-filter` es un efecto decorativo: si el navegador no lo soporta, las tarjetas mantienen un fondo claro legible.

## ⚖️ Aviso

Proyecto personal y educativo. El juego del impostor (todos con una palabra secreta menos uno) es un formato de fiesta clásico; este proyecto es una implementación propia e independiente, sin recursos de terceros. El estilo visual se inspira en [quest-app](https://jhonvegamas.github.io/quest-app/) de jhonvega.
