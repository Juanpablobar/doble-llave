# Doble Llave

Sitio web de demostración para un local de escape rooms ficticio, con casas en Ciudad de México y Guadalajara.

**Entrar al cuarto:** https://juanpablobar.github.io/doble-llave/

**Ver el sitio sin juego:** https://juanpablobar.github.io/doble-llave/sitio.html

![Portada de Doble Llave](docs/img/portada.png)

## Qué incluye

- Portada con la casa en corte: cada fotografía lleva a la página de su cuarto
- Comparador por tamaño de equipo, niños, primera vez y sustos
- Una página por cuarto con historia, dificultad, accesibilidad y precio
- Un candado que se abre con datos escondidos en las páginas de los cuartos y da un descuento
- Reserva de prueba con disponibilidad de ejemplo y total en vivo (no envía ni guarda datos)

## La página de inicio es un cuarto

![El cuarto interactivo](docs/img/dentro.png)

Un cuarto en 3D que se juega en el navegador, en computadora o celular. Los cuartos, precios y casas del sitio son objetos del lugar, y al salir se gana el descuento. Usa [Three.js](https://threejs.org) desde jsDelivr. El cuarto está en `docs/dentro/cuarto.js` y los acertijos en `docs/dentro/juego.js`; su página la genera `src/build.mjs`.

## Cómo editarlo

El sitio es HTML, CSS y JavaScript sin dependencias. Los textos, precios, cuartos y sucursales están en `src/data.mjs`; las fotografías, en `src/fotos.mjs`. Después de cambiarlos, regenera las páginas:

```
node src/build.mjs
```

Los estilos y la interacción se editan directamente en `docs/styles.css` y `docs/app.js`. GitHub Pages publica la carpeta `docs/` de la rama `main`.

La combinación del candado (2-4-3) sale de los textos: sobresaltos del cine, asientos del tranvía y cerraduras de la bóveda. Si los cambias, actualiza `clave` en `docs/app.js`.

## Créditos

Fotografías de [Unsplash](https://unsplash.com/license), servidas desde su propia red.
