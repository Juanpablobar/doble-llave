# Doble Llave

Sitio web de demostración para un local de escape rooms ficticio, con casas en Ciudad de México y Guadalajara.

**Ver el sitio:** https://juanpablobar.github.io/doble-llave/

![Portada de Doble Llave](docs/img/portada.png)

## Qué incluye

- Portada con la casa en corte: cada cuarto ilustrado lleva a su página
- Comparador por tamaño de equipo, niños, primera vez y sustos
- Una página por cuarto con historia, dificultad, accesibilidad y precio
- Un candado que se abre contando objetos en las ilustraciones y da un descuento
- Reserva de prueba con disponibilidad de ejemplo y total en vivo (no envía ni guarda datos)

## Cómo editarlo

Es HTML, CSS y JavaScript sin dependencias. Los textos, precios, cuartos y sucursales están en `src/data.mjs`; las ilustraciones SVG, en `src/scenes.mjs`. Después de cambiarlos, regenera las páginas:

```
node src/build.mjs
```

Los estilos y la interacción se editan directamente en `docs/styles.css` y `docs/app.js`. GitHub Pages publica la carpeta `docs/` de la rama `main`.

La combinación del candado depende de los dibujos: si cambias las ventanas del tranvía, los frascos amarillos o los ajolotes, actualiza `clave` en `docs/app.js`.
