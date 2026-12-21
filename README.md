# Doble Llave

Sitio web de demostración para un local de escape rooms ficticio, con casas en Ciudad de México y Guadalajara.

**Ver el sitio:** https://juanpablobar.github.io/doble-llave/

![Portada de Doble Llave](docs/img/portada.png)

## Qué incluye

- Portada con la casa en corte: cada fotografía lleva a la página de su cuarto
- Comparador por tamaño de equipo, niños, primera vez y sustos
- Una página por cuarto con historia, dificultad, accesibilidad y precio
- Un candado que se abre con datos escondidos en las páginas de los cuartos y da un descuento
- Reserva de prueba con disponibilidad de ejemplo y total en vivo (no envía ni guarda datos)

## Cómo editarlo

Es HTML, CSS y JavaScript sin dependencias. Los textos, precios, cuartos y sucursales están en `src/data.mjs`; las fotografías, en `src/fotos.mjs`. Después de cambiarlos, regenera las páginas:

```
node src/build.mjs
```

Los estilos y la interacción se editan directamente en `docs/styles.css` y `docs/app.js`. GitHub Pages publica la carpeta `docs/` de la rama `main`.

La combinación del candado (2-4-3) sale de los textos: sobresaltos del cine, asientos del tranvía y cerraduras de la bóveda. Si los cambias, actualiza `clave` en `docs/app.js`.

## Créditos

Fotografías de [Unsplash](https://unsplash.com/license), servidas desde su propia red.
