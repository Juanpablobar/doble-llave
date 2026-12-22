// Genera las páginas de docs/ a partir de data.mjs. Uso: node src/build.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { cuartos, sedes, precios, descuentoEntreSemana, cupon, dificultad, sustos, faq } from './data.mjs';
import { foto, fotos } from './fotos.mjs';

const URL_BASE = 'https://juanpablobar.github.io/doble-llave/';
const docs = new URL('../docs/', import.meta.url);
mkdirSync(new URL('cuartos/', docs), { recursive: true });
mkdirSync(new URL('img/', docs), { recursive: true });
mkdirSync(new URL('dentro/', docs), { recursive: true });

// Una llave con dos ojos: la "doble llave".
const llave = '<g fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="28" cy="12" r="8"/><path d="M20 15v21M20 27h8M20 36h6"/></g>';
const logo = `<svg class="mark" viewBox="0 0 40 40" stroke="currentColor" aria-hidden="true">${llave}</svg>`;
writeFileSync(new URL('img/icono.svg', docs), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><rect width="56" height="56" rx="13" fill="#2b3fe0"/><g transform="translate(8 8)" stroke="#fff">${llave}</g></svg>\n`);
writeFileSync(new URL('.nojekyll', docs), '');

const nivel = n => `<span class="nivel" role="img" aria-label="Dificultad ${n} de 5">${[1, 2, 3, 4, 5].map(i => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;
const pesos = n => '$' + n.toLocaleString('es-MX');
const enSedes = q => q.sedes.map(s => sedes.find(x => x.id === s).nombre).join(' y ');

function page({ file, title, desc, body, cls = '', style = '', data = '', base = '' }) {
  const up = file.includes('/') ? '../' : '';
  const nav = [['#cuartos', 'Cuartos'], ['#visita', 'Cómo funciona'], ['#precios', 'Precios'], ['#grupos', 'Grupos'], ['#sucursales', 'Sucursales'], ['#dudas', 'Dudas']];
  const home = file === 'sitio.html' ? '' : up + 'sitio.html';
  const url = URL_BASE + (file);
  writeFileSync(new URL(file, docs), `<!DOCTYPE html>
<html lang="es-MX">
<head>
<meta charset="utf-8">${base}
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#2b3fe0">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_MX">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${URL_BASE}img/portada.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}img/icono.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;700;800&display=swap">
<link rel="stylesheet" href="${up}styles.css">
</head>
<body class="${cls}"${style ? ` style="${style}"` : ''}>
<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="top">
  <a class="logo" href="${home || '#contenido'}">${logo}Doble Llave</a>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menú</button>
  <nav id="nav" aria-label="Principal">${nav.map(([h, t]) => `<a href="${home}${h}">${t}</a>`).join('')}</nav>
  <a class="btn top-cta" href="${up}reservar.html">Reservar</a>
</header>
<main id="contenido">
${body(up)}
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <div><a class="logo" href="${home || '#contenido'}">${logo}Doble Llave</a><p>Cuartos de escape en Ciudad de México y Guadalajara.</p></div>
    <div><h2>Cuartos</h2>${cuartos.map(q => `<a href="${up}cuartos/${q.id}.html">${q.nombre}</a>`).join('')}<a href="${up}index.html">Cuarto de práctica en 3D</a></div>
    <div><h2>Visítanos</h2>${sedes.map(s => `<p><b>${s.nombre}</b><br>${s.dir}<br>${s.tel}</p>`).join('')}</div>
    <div><h2>Horario</h2><p>Martes a viernes<br>13:00 a 22:00</p><p>Sábado y domingo<br>10:00 a 22:00</p><p>Lunes cerrado</p></div>
  </div>
  <p class="wrap legal">Sitio de demostración. Doble Llave es un negocio ficticio: las direcciones, los teléfonos y las reservas no son reales. Fotografías de <a href="https://unsplash.com/license">Unsplash</a>. Muestra diseñada por Campao. <a href="https://campao.com.mx/?utm_source=muestra-doble-llave" style="color:inherit;text-decoration:underline;text-underline-offset:3px;font-weight:600">Quiero una página para mi negocio</a>.</p>
</footer>
${data}<script src="${up}app.js" defer></script>
</body>
</html>
`);
}

/* ---------- Portada ---------- */
const casa = `<div class="casa-w">
<ul class="casa">
${['cine', 'boveda', 'botica', 'tranvia', 'submarino'].map((id, i) => `<li style="--i:${i}"><a href="cuartos/${id}.html">${foto(id, { sizes: '(max-width: 820px) 46vw, 26vw', pronto: true })}<span>${cuartos.find(x => x.id === id).nombre}</span></a></li>`).join('\n')}
<li style="--i:5"><a href="#sucursales">${foto('recepcion', { sizes: '(max-width: 820px) 46vw, 26vw', pronto: true })}<span>Recepción</span></a></li>
</ul></div>`;

const fila = q => `<li class="fila" data-id="${q.id}" data-min="${q.min}" data-max="${q.max}" data-ninos="${+q.ninos}" data-primera="${+q.primera}" data-susto="${q.susto}" style="--c:${q.color};--s:${q.suave}">
  <a class="fila-img" href="cuartos/${q.id}.html" tabindex="-1" aria-hidden="true">${foto(q.id, { sizes: '(max-width: 820px) 92vw, 45vw' })}</a>
  <div class="fila-t">
    <h3><a href="cuartos/${q.id}.html">${q.nombre}</a></h3>
    <p>${q.corto}</p>
    <dl class="datos">
      <div><dt>Dificultad</dt><dd>${nivel(q.dif)}${dificultad[q.dif]}</dd></div>
      <div><dt>Equipo</dt><dd>${q.min} a ${q.max} personas</dd></div>
      <div><dt>Edad</dt><dd>Desde ${q.edad} años</dd></div>
      <div><dt>Miedo</dt><dd>${sustos[q.susto]}</dd></div>
    </dl>
    <p class="acc"><a class="btn color" href="reservar.html?cuarto=${q.id}" aria-label="Reservar ${q.nombre}">Reservar</a><a class="lk" href="cuartos/${q.id}.html" aria-label="Ver detalles de ${q.nombre}">Ver detalles</a></p>
  </div>
</li>`;

const pin = (x, y) => `<path d="M${x} ${y}c-18-22-26-34-26-46a26 26 0 0 1 52 0c0 12-8 24-26 46z" fill="#ff9b42"/><circle cx="${x}" cy="${y - 49}" r="7" fill="#12173d"/><path d="M${x - 3} ${y - 47}h6l4 15h-14z" fill="#12173d"/>`;
const texto = t => `<g font-family="Rubik,sans-serif" font-size="16" font-weight="500" fill="#12173d">${t}</g>`;
const ruta = d => `<path d="${d}" fill="none" stroke="#2b3fe0" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round"/>`;
const croquis = {
  roma: `<svg viewBox="0 0 480 220" role="img" aria-label="Croquis: Casa Roma está en Calle Cerrajeros, entre el Metro Insurgentes y un parque"><rect width="480" height="220" fill="#dfe5ff"/><g stroke="#fff" stroke-width="24" fill="none"><path d="M0 60H480M0 160H480M110 0V220M300 0V220"/></g><rect x="326" y="80" width="140" height="60" rx="8" fill="#a9dcc0"/>${texto('<text x="370" y="115">Parque</text><text x="326" y="166">Calle Cerrajeros</text><circle cx="58" cy="60" r="18" fill="#c42a63"/><text x="51" y="66" fill="#fff" font-weight="700">M</text><text x="126" y="66">Insurgentes</text>')}${ruta('M82 60H110V160H196')}${pin(210, 160)}</svg>`,
  americana: `<svg viewBox="0 0 480 220" role="img" aria-label="Croquis: Casa Americana está en Calle Picaporte, a unas cuadras de la estación Juárez"><rect width="480" height="220" fill="#dfe5ff"/><g stroke="#fff" stroke-width="24" fill="none"><path d="M0 46H480M0 140H480M80 0V220M200 0V220M320 0V220"/></g><rect x="344" y="66" width="116" height="54" rx="8" fill="#a9dcc0"/>${texto('<text x="378" y="98">Jardín</text><text x="334" y="146">Calle Picaporte</text><circle cx="430" cy="46" r="18" fill="#0b7487"/><text x="425" y="52" fill="#fff" font-weight="700">T</text><text x="346" y="52">Juárez</text>')}${ruta('M320 46V140H156')}${pin(140, 140)}</svg>`,
};

page({
  file: 'sitio.html', cls: 'home',
  title: 'Doble Llave: cuartos de escape en CDMX y Guadalajara',
  desc: 'Cinco cuartos de escape para equipos de 2 a 8 personas. Elige tu historia, junta a tu equipo y encuentra la salida en 60 minutos.',
  body: () => `<section class="hero">
  <div class="wrap hero-in">
    <div class="hero-t">
      <h1>Una casa, cinco cuartos y 60 minutos para salir</h1>
      <p>Doble Llave es un escape room para equipos de 2 a 8 personas. Entras en una historia, resuelves sus acertijos y encuentras la salida antes de que acabe la hora.</p>
      <p class="acc"><a class="btn" href="reservar.html">Reservar un cuarto</a><a class="btn line" href="#cuartos">Comparar los cinco</a></p>
      <p class="hint">Toca cualquier cuarto de la casa para entrar.</p>
    </div>
    ${casa}
  </div>
</section>

<section id="cuartos" class="wrap sec">
  <h2>Encuentra el cuarto para tu equipo</h2>
  <form class="filtro" id="filtro">
    <div class="paso"><span id="lbl-n">¿Cuántos son?</span><button type="button" data-d="-1" aria-label="Una persona menos">−</button><output id="n" aria-labelledby="lbl-n">4</output><button type="button" data-d="1" aria-label="Una persona más">+</button></div>
    <label><input type="checkbox" name="ninos"><span>Vienen niños</span></label>
    <label><input type="checkbox" name="primera"><span>Es nuestra primera vez</span></label>
    <label><input type="checkbox" name="calma"><span>Sin sustos</span></label>
  </form>
  <p class="cuenta" id="cuenta" role="status"></p>
  <ul class="filas">${cuartos.map(fila).join('\n')}</ul>
</section>

<section id="visita" class="visita">
  <div class="wrap sec">
    <h2>Así son tus 90 minutos con nosotros</h2>
    <p class="lead">Llega diez minutos antes. No hace falta saber nada ni traer nada especial.</p>
    <ol class="linea">
      <li><b>15 min</b><h3>Llegada</h3><p>Guardan sus cosas en un casillero y su anfitrión les cuenta la historia y las reglas.</p></li>
      <li class="juego"><b>60 min</b><h3>El juego</h3><p>Empieza el reloj. Buscan, prueban y conectan pistas. Su anfitrión los sigue por cámara y les ayuda por radio cada vez que lo pidan.</p></li>
      <li><b>15 min</b><h3>El final</h3><p>Les resolvemos lo que quedó pendiente y se llevan su foto de equipo.</p></li>
    </ol>
  </div>
</section>

<section id="acertijo" class="acertijo">
  <div class="wrap sec acertijo-in">
    <div>
      <h2>Practica con este candado</h2>
      <p class="lead">La combinación está escondida en las páginas de tres cuartos. Si lo abres, te llevas ${cupon.pct}% de descuento.</p>
      <ol class="pistas">
        <li><span>Sobresaltos en <a href="cuartos/cine.html">Función de medianoche</a></span></li>
        <li><span>Asientos en <a href="cuartos/tranvia.html">El último tranvía</a></span></li>
        <li><span>Cerraduras en <a href="cuartos/boveda.html">Bóveda 9</a></span></li>
      </ol>
      <p>Lee con calma cada página: el número está escrito con letra. El candado recuerda lo que lleves puesto.</p>
    </div>
    <div class="candado" id="candado">
      <svg viewBox="0 0 300 120" aria-hidden="true"><path class="arco" d="M70 160V94a80 80 0 0 1 160 0v66" fill="none" stroke="#dfe5ff" stroke-width="28"/></svg>
      <div class="cuerpo">
        <div class="diales">${['sobresaltos', 'asientos', 'cerraduras'].map((n, i) => `<div class="dial" role="group" aria-label="Número ${i + 1}, ${n}"><button type="button" data-i="${i}" data-d="1" aria-label="Subir">▲</button><output>0</output><button type="button" data-i="${i}" data-d="-1" aria-label="Bajar">▼</button></div>`).join('')}</div>
        <button type="button" class="btn ink" id="abrir">Abrir</button>
        <p id="msg" role="status">Usa las flechas para girar cada número.</p>
      </div>
    </div>
  </div>
</section>

<section id="precios" class="wrap sec precios">
  <div>
    <h2>Mientras más son, menos paga cada quien</h2>
    <p class="lead">Todos los cuartos cuestan lo mismo. El precio es por persona e incluye la hora de juego, pistas ilimitadas, casillero y foto.</p>
    <p>Los menores de 6 años no pagan. Apartas con el 30% y el resto lo cubres al llegar, en efectivo o con tarjeta.</p>
  </div>
  <table>
    <caption class="sr">Precio por persona según el tamaño del equipo</caption>
    <thead><tr><th scope="col">Equipo</th><th scope="col">Martes a jueves</th><th scope="col">Viernes a domingo</th></tr></thead>
    <tbody>${precios.map(x => `<tr><th scope="row">${x.min === x.max ? x.min : `${x.min} a ${x.max}`} personas</th><td>${pesos(x.pp - descuentoEntreSemana)}</td><td>${pesos(x.pp)}</td></tr>`).join('')}</tbody>
  </table>
</section>

<section id="grupos" class="grupos">
  <div class="wrap sec">
    <h2>También para fiestas, empresas y escuelas</h2>
    <div class="planes">
      <article>${foto('cumple', { alt: true, sizes: '(max-width: 820px) 92vw, 30vw' })}<h3>Cumpleaños</h3><p>Un cuarto para hasta 8 invitados y después el patio de Casa Roma por hora y media. Puedes traer el pastel; nosotros ponemos platos, velas y agua fresca.</p><p class="pr"><b>${pesos(3400)}</b> hasta 8 personas</p></article>
      <article>${foto('empresa', { alt: true, sizes: '(max-width: 820px) 92vw, 30vw' })}<h3>Empresas</h3><p>Hasta 30 personas repartidas en los cinco cuartos al mismo tiempo. Al terminar, una facilitadora conversa con cada equipo sobre cómo se comunicaron. Emitimos factura.</p><p class="pr"><b>${pesos(420)}</b> por persona, desde 12</p></article>
      <article>${foto('escuela', { alt: true, sizes: '(max-width: 820px) 92vw, 30vw' })}<h3>Escuelas</h3><p>Visitas de martes a viernes por la mañana, con acertijos ajustados a secundaria, preparatoria o universidad. Los docentes acompañan sin costo.</p><p class="pr"><b>${pesos(180)}</b> por estudiante, desde 15</p></article>
    </div>
    <p>Para apartar un evento, llámanos al ${sedes[0].tel} con dos semanas de anticipación.</p>
  </div>
</section>

<section id="sucursales" class="wrap sec">
  <h2>Dos casas para jugar</h2>
  <div class="sedes">${sedes.map(s => `<article>
    ${croquis[s.id]}
    <h3>${s.nombre}, ${s.ciudad}</h3>
    <p><b>${s.dir}</b><br>${s.nota}</p>
    <dl>${s.llegar.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}<div><dt>Cuartos</dt><dd>${cuartos.filter(q => q.sedes.includes(s.id)).map(q => q.nombre).join(', ')}.</dd></div></dl>
    <a class="btn" href="reservar.html?sede=${s.id}">Reservar en ${s.nombre}</a>
  </article>`).join('')}</div>
</section>

<section id="dudas" class="wrap sec dudas">
  <h2>Dudas frecuentes</h2>
  <div>${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
</section>

<section class="cierre"><div class="wrap"><h2>¿Ya tienes equipo?</h2><a class="btn" href="reservar.html">Reservar un cuarto</a></div></section>`,
});

/* ---------- Una página por cuarto ---------- */
for (const q of cuartos) {
  const mejor = precios.find(x => q.max >= x.min && q.max <= x.max).pp - descuentoEntreSemana;
  page({
    file: `cuartos/${q.id}.html`, cls: 'cuarto', style: `--c:${q.color};--s:${q.suave}`,
    title: `${q.nombre} | Doble Llave`, desc: q.corto,
    body: up => `<section class="q-hero"><div class="wrap q-in">
  <div><a class="volver" href="${up}sitio.html#cuartos">← Todos los cuartos</a><h1>${q.nombre}</h1><p>${q.corto}</p><p class="acc"><a class="btn" href="${up}reservar.html?cuarto=${q.id}">Reservar este cuarto</a></p></div>
  ${foto(q.id, { alt: true, sizes: '(max-width: 820px) 92vw, 52vw', pronto: true })}
</div></section>
<section class="ficha" aria-label="Datos del cuarto"><dl class="wrap">
  <div><dt>Dificultad</dt><dd>${nivel(q.dif)}${dificultad[q.dif]}</dd></div>
  <div><dt>Equipo</dt><dd>${q.min} a ${q.max} personas</dd></div>
  <div><dt>Duración</dt><dd>60 minutos</dd></div>
  <div><dt>Edad</dt><dd>Desde ${q.edad} años</dd></div>
  <div><dt>Dónde</dt><dd>${enSedes(q)}</dd></div>
</dl></section>
<div class="wrap sec q-cuerpo">
  <section class="hist"><h2>La historia</h2>${q.historia.map(t => `<p>${t}</p>`).join('')}<p class="ideal">${q.ideal}</p></section>
  <section><h2>Lo que vas a hacer</h2><ul class="haces">${q.haces.map(t => `<li>${t}</li>`).join('')}</ul></section>
  <section class="galeria" aria-label="Fotos del ambiente">${[2, 3].map(n => foto(q.id + n, { alt: true, sizes: '(max-width: 820px) 92vw, 46vw' })).join('')}</section>
  <section class="saber"><h2>Antes de venir</h2><dl>
    <div><dt>Miedo</dt><dd>${q.susto_txt}</dd></div>
    <div><dt>Esfuerzo</dt><dd>${q.esfuerzo}</dd></div>
    <div><dt>Accesibilidad</dt><dd>${q.acceso}</dd></div>
    <div><dt>Precio</dt><dd>Desde ${pesos(mejor)} por persona, entre semana y con equipo de ${q.max}. <a href="${up}sitio.html#precios">Ver todos los precios</a></dd></div>
  </dl></section>
</div>
<section class="wrap sec otros"><h2>Los otros cuartos de la casa</h2><ul>${cuartos.filter(o => o !== q).map(o => `<li><a href="${o.id}.html">${foto(o.id, { sizes: '(max-width: 820px) 46vw, 23vw' })}<b>${o.nombre}</b><span>${dificultad[o.dif]}, ${o.min} a ${o.max} personas</span></a></li>`).join('')}</ul></section>`,
  });
}

/* ---------- Reserva ---------- */
const cliente = {
  precios, descuentoEntreSemana, cupon: { codigo: cupon.codigo, pct: cupon.pct },
  sedes: sedes.map(({ id, nombre, dir, ciudad }) => ({ id, nombre, dir, ciudad })),
  cuartos: cuartos.map(({ id, nombre, min, max, edad, sedes }) => ({ id, nombre, min, max, edad, sedes })),
};
page({
  file: 'reservar.html', cls: 'reserva', title: 'Reservar | Doble Llave', desc: 'Elige casa, cuarto, equipo y horario. Ves el precio total antes de confirmar.',
  data: `<script type="application/json" id="datos">${JSON.stringify(cliente)}</script>\n`,
  body: () => `<div class="wrap r-cab"><h1>Reserva tu cuarto</h1><p>Esta es una demostración: puedes probarla completa, pero no se cobra ni se envía nada.</p></div>
<form class="wrap r-in" id="reserva" novalidate>
  <div class="pasos">
    <fieldset><legend>¿En qué casa?</legend><div class="ops dos">${sedes.map(s => `<label><input type="radio" name="sede" value="${s.id}"><span><b>${s.nombre}</b>${s.ciudad}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>¿Qué cuarto?</legend><div class="ops tres">${cuartos.map(q => `<label class="con-img"><input type="radio" name="cuarto" value="${q.id}"><span>${foto(q.id, { sizes: '(max-width: 820px) 46vw, 20vw' })}<b>${q.nombre}</b><em>${q.min} a ${q.max} personas, ${dificultad[q.dif].toLowerCase()}</em></span></label>`).join('')}</div></fieldset>
    <fieldset><legend>¿Cuántos juegan?</legend><div class="ops nums">${[2, 3, 4, 5, 6, 7, 8].map(n => `<label><input type="radio" name="gente" value="${n}"><span><b>${n}</b></span></label>`).join('')}</div></fieldset>
    <fieldset><legend>¿Qué día?</legend><div class="ops dias" id="dias"></div></fieldset>
    <fieldset><legend>¿A qué hora?</legend><div class="ops horas" id="horas"></div></fieldset>
    <fieldset><legend>¿Cómo se llama su equipo?</legend><input class="txt" name="equipo" maxlength="30" autocomplete="off" aria-label="Nombre del equipo" placeholder="Por ejemplo, Las Ganzúas"></fieldset>
  </div>
  <aside class="resumen" aria-label="Resumen de la reserva">
    <h2>Tu reserva</h2>
    <dl id="res"></dl>
    <label class="cup">Código de descuento<input class="txt" name="cupon" autocomplete="off" maxlength="12"></label>
    <p id="cup-msg" class="chico" role="status"></p>
    <p class="total"><span>Total</span><b id="total"></b></p>
    <p class="chico" id="anticipo"></p>
    <button class="btn" type="submit">Confirmar reserva</button>
    <p id="err" class="err" role="alert"></p>
  </aside>
</form>
<section class="wrap listo" id="listo" hidden tabindex="-1" aria-labelledby="listo-t"></section>`,
});

page({
  file: '404.html', cls: 'cuarto', style: '--c:#2b3fe0;--s:#e6ebff', title: 'Página no encontrada | Doble Llave', desc: 'Esta puerta no lleva a ningún lado.',
  base: '\n<base href="/doble-llave/">', // GitHub Pages sirve el 404 desde cualquier ruta
  body: () => `<section class="q-hero"><div class="wrap q-in"><div><h1>Esta puerta no lleva a ningún lado</h1><p>La página que buscas no existe o cambió de lugar.</p><p class="acc"><a class="btn" href="sitio.html">Volver a la casa</a></p></div>${foto('recepcion', { alt: true, pronto: true })}</div></section>`,
});
/* ---------- Inicio: el cuarto jugable en 3D (su código vive en docs/dentro/) ---------- */
for (const s of sedes) writeFileSync(new URL(`img/mapa-${s.id}.svg`, docs), croquis[s.id].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="550" ') + '\n');
const datosJuego = {
  precios, descuentoEntreSemana, cupon: { codigo: cupon.codigo, pct: cupon.pct }, sedes,
  cuartos: cuartos.map(q => ({ id: q.id, nombre: q.nombre, corto: q.corto, color: q.color, min: q.min, max: q.max, edad: q.edad, dif: q.dif, nivel: dificultad[q.dif], miedo: sustos[q.susto], donde: enSedes(q), foto: `https://images.unsplash.com/photo-${fotos[q.id][0]}?auto=format&fit=crop&ar=8:5&w=900&q=75` })),
};
writeFileSync(new URL('index.html', docs), `<!DOCTYPE html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Doble Llave: cuartos de escape en CDMX y Guadalajara</title>
<script>if (/^#(cuartos|visita|precios|grupos|sucursales|dudas)$/.test(location.hash)) location.replace('sitio.html' + location.hash);</script>
<link rel="canonical" href="${URL_BASE}">
<meta name="description" content="Se cerró la puerta y se fue la luz. Explora el cuarto, resuelve los acertijos y encuentra la salida.">
<meta name="theme-color" content="#05060f">
<meta property="og:title" content="Estás adentro de Doble Llave">
<meta property="og:description" content="Se cerró la puerta y se fue la luz. ¿Puedes salir?">
<meta property="og:image" content="${URL_BASE}img/dentro.png">
<meta property="og:url" content="${URL_BASE}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="img/icono.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://images.unsplash.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;700;800&display=swap">
<link rel="stylesheet" href="dentro/estilo.css">
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
</head>
<body>
<canvas id="vista" aria-label="Cuarto cerrado en 3D. Usa las flechas para girar y la lista de objetos para interactuar." role="img"></canvas>
<div class="parpado a"></div><div class="parpado b"></div>
<p id="cargando">Abriendo los ojos…</p>
<div class="barra">
  <h1>${logo}Doble Llave</h1>
  <button class="chip" id="mudo" type="button" aria-pressed="false">Silenciar</button>
  <a class="chip verde" href="sitio.html">Salir al sitio</a>
</div>
<div id="objetos" role="group" aria-label="Objetos del cuarto"></div>
<p id="ayuda">Arrastra para mirar alrededor y toca lo que te llame la atención</p>
<button class="giro" id="izq" type="button" aria-label="Girar a la izquierda">‹</button>
<button class="giro" id="der" type="button" aria-label="Girar a la derecha">›</button>
<div id="pista-obj" hidden></div><div id="marca" hidden></div>
<div id="voz" role="status"><b>Inés</b><p></p></div>
<div class="abajo">
  <button class="chip" id="pedir" type="button">Pedir pista</button>
  <div id="cosas"><button class="chip" id="i-llave" type="button" hidden>Llave de latón</button><button class="chip" id="i-num" type="button" hidden></button><button class="chip" id="i-uv" type="button" aria-pressed="false" hidden><span>Luz negra</span></button></div>
</div>
<aside id="panel" aria-label="Lo que encontraste" hidden><button id="cerrar" type="button" aria-label="Cerrar">×</button><div id="hoja"></div></aside>
<div id="blanco"></div>
<section id="final" hidden>
  <h2 tabindex="-1">Saliste.</h2>
  <p class="t"></p>
  <p>Este era el cuarto de práctica. Los de verdad duran 60 minutos y se juegan en equipo. Te ganaste ${cupon.pct}% de descuento con el código <b>${cupon.codigo}</b>, que ya está puesto en tu reserva.</p>
  <div class="acc"><a class="btn dos" href="reservar.html">Reservar un cuarto</a><a class="lk" href="sitio.html">Ver el sitio completo</a><button class="lk" id="otra" type="button" style="background:none;border:0;padding:0">Jugar otra vez</button></div>
</section>
<noscript><p style="position:fixed;inset:0;z-index:10;display:grid;place-content:center;background:#05060f">El cuarto necesita JavaScript. <a href="sitio.html">Ver el sitio sin juego</a></p></noscript>
<script type="application/json" id="datos">${JSON.stringify(datosJuego)}</script>
<script>addEventListener('error', () => { if (!document.body.classList.contains('despierto')) document.getElementById('cargando').innerHTML = 'No pudimos abrir el cuarto en este navegador. <a href="sitio.html" style="pointer-events:auto">Ver el sitio</a>'; }, true);</script>
<script type="module" src="dentro/juego.js"></script>
</body>
</html>
`);
console.log('Sitio generado en docs/');

/* La dirección anterior del cuarto lleva al inicio */
writeFileSync(new URL('dentro/index.html', docs), `<!DOCTYPE html>
<html lang="es-MX"><head><meta charset="utf-8"><title>Doble Llave</title><meta http-equiv="refresh" content="0; url=../"><link rel="canonical" href="${URL_BASE}"></head>
<body><p><a href="../">Entrar al cuarto</a></p></body></html>
`);
