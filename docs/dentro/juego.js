// Reglas del juego, cámara e interfaz.
import * as THREE from 'three';
import { crearCuarto } from './cuarto.js';

const $ = s => document.querySelector(s);
const D = JSON.parse($('#datos').textContent);
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tactil = matchMedia('(pointer: coarse)').matches;
const pesos = n => '$' + n.toLocaleString('es-MX');
const CLAVE = '7294', FACIL_A_DIFICIL = ['submarino', 'tranvia', 'botica', 'cine', 'boveda'];
const espera = ms => new Promise(r => setTimeout(r, ms));

/* ---- Partida: se guarda por si el visitante abre otra página y vuelve ---- */
const nueva = () => ({ luz: false, nota: false, empujados: [], abierto: false, llave: false, uv: false, tomada: false, vistos: [], fin: false, seg: 0 });
let E = nueva();
try { Object.assign(E, JSON.parse(sessionStorage.getItem('dl-cuarto') || '{}')); } catch { /* partida nueva */ }
if (E.fin) E = nueva();
const guardar = () => { try { sessionStorage.setItem('dl-cuarto', JSON.stringify(E)); } catch { /* sin almacenamiento */ } };

/* ---- Sonido, hecho con osciladores ---- */
let audio, mudo = false;
const despertarAudio = () => { audio ||= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); };
const tono = (f, dur, { tipo = 'sine', vol = 0.12, a = f, cuando = 0 } = {}) => {
  if (!audio || mudo) return;
  const t = audio.currentTime + cuando, o = audio.createOscillator(), g = audio.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(a, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
};
const ruido = (dur, f, vol = 0.1) => {
  if (!audio || mudo) return;
  const b = audio.createBuffer(1, audio.sampleRate * dur, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = audio.createBufferSource(), q = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = vol; s.connect(q).connect(g).connect(audio.destination); s.start();
};
const S = {
  clic: () => { tono(900, 0.05, { tipo: 'square', vol: 0.03 }); ruido(0.05, 2400, 0.1); },
  golpe: () => { tono(130, 0.25, { a: 45, vol: 0.3 }); ruido(0.18, 500, 0.4); },
  mal: () => { tono(170, 0.28, { tipo: 'sawtooth', vol: 0.07, a: 110 }); },
  bien: () => [523, 659, 784].forEach((f, i) => tono(f, 0.35, { vol: 0.09, cuando: i * 0.09 })),
  radio: () => ruido(0.22, 1900, 0.09),
  puerta: () => { tono(85, 1.6, { tipo: 'sawtooth', vol: 0.05, a: 190 }); ruido(1.2, 320, 0.2); [392, 523, 659, 784].forEach((f, i) => tono(f, 1.2, { vol: 0.08, cuando: 0.5 + i * 0.13 })); },
};

/* ---- Voz de Inés por la radio ---- */
let apagarVoz;
const decir = (texto, seg = 0) => {
  $('#voz p').textContent = texto; $('#voz').classList.add('on'); S.radio(); clearTimeout(apagarVoz);
  apagarVoz = setTimeout(() => $('#voz').classList.remove('on'), (seg || 4 + texto.length / 13) * 1000);
};

/* ---- Escena ---- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('#vista'), antialias: true, powerPreference: 'high-performance' }); } catch { location.replace('../index.html'); throw new Error('Este navegador no puede mostrar el cuarto en 3D'); }
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const C = await crearCuarto(renderer, D);
const cam = new THREE.PerspectiveCamera(62, 1, 0.05, 30); cam.rotation.order = 'YXZ';

const CASA = new THREE.Vector3(0, 1.58, 0);
// De pie, el visitante se recarga un poco hacia atrás de donde mira, para ver cada muro completo
const dePie = y => new THREE.Vector3(Math.sin(y) * 0.95, 1.58, Math.cos(y) * 0.95);
const pos = dePie(0.5), meta = pos.clone();
let yaw = 0.5, pitch = -0.12, yawM = 0.5, pitchM = -0.05, corrX = 0, corrY = 0;
let nivel = E.luz ? 1 : 0, uv = 0, uvM = 0, enfocado = null, saliendo = false;
const puntero = new THREE.Vector2(0, 0), rayo = new THREE.Raycaster(), haz = new THREE.Vector3(0, 1.4, -3), hazM = haz.clone();

const mirar = (desde, hacia) => {
  const d = hacia.clone().sub(desde); const y = Math.atan2(-d.x, -d.z);
  yawM = y + Math.round((yawM - y) / (2 * Math.PI)) * 2 * Math.PI; pitchM = Math.asin(d.y / d.length()); meta.copy(desde);
};
const centro = o => new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
// Se acerca a un objeto, siempre desde el lado del centro del cuarto
const acercar = (id, dist) => {
  const o = C.objetos[id], c = centro(o), n = new THREE.Vector3(0, 0, 1).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion()));
  if (id === 'nota') n.set(0, 1, -0.45).normalize(); else if (id === 'cajon' && E.uv) n.set(0.1, 1, -0.75).normalize(); else if (Math.abs(n.y) > 0.5 || ['radio', 'regalo'].includes(id)) n.copy(CASA).sub(c).setY(0.25).normalize();
  mirar(c.clone().addScaledVector(n, dist * (innerWidth < innerHeight ? 1.45 : 1)), c);
};

/* ---- Panel de información ---- */
const panel = $('#panel');
let antes = null;
const abrir = (html, id, dist = 1.3) => {
  enfocado = id; if (id) acercar(id, dist);
  antes ||= document.activeElement; $('#hoja').innerHTML = html; panel.hidden = false; $('#pista-obj').hidden = true; panel.scrollTop = 0; $('#cerrar').focus({ preventScroll: true });
};
const cerrar = () => { if (panel.hidden) return; panel.hidden = true; enfocado = null; pitchM = 0; if (antes?.isConnected) antes.focus({ preventScroll: true }); antes = null; };
$('#cerrar').onclick = cerrar;
const nivelHtml = n => `<span class="nivel" role="img" aria-label="Dificultad ${n} de 5">${[1, 2, 3, 4, 5].map(i => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;

const fichaCuarto = id => {
  const q = D.cuartos.find(c => c.id === id), ya = E.empujados.includes(id);
  return `<h2>${q.nombre}</h2><p>${q.corto}</p><dl><div><dt>Dificultad</dt><dd>${nivelHtml(q.dif)}${q.nivel}</dd></div><div><dt>Equipo</dt><dd>${q.min} a ${q.max} personas</dd></div><div><dt>Edad</dt><dd>Desde ${q.edad} años</dd></div><div><dt>Miedo</dt><dd>${q.miedo}</dd></div><div><dt>Dónde</dt><dd>${q.donde}</dd></div></dl>
    <div class="acc">${E.abierto ? `<a class="btn" href="../reservar.html?cuarto=${id}">Reservar</a>` : `<button class="btn" data-empujar="${id}"${ya ? ' disabled' : ''}>${ya ? 'Ya está empujado' : 'Empujar el cuadro'}</button>`}<a class="lk" href="../cuartos/${id}.html" target="_blank" rel="noopener">Ver todo sobre este cuarto</a></div>`;
};
const fichaSede = i => { const s = D.sedes[i]; return `<h2>${s.nombre}, ${s.ciudad}</h2><p><b>${s.dir}</b><br>${s.nota}</p><dl>${s.llegar.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}<div><dt>Horario</dt><dd>Martes a viernes, 13:00 a 22:00. Sábado y domingo, 10:00 a 22:00.</dd></div><div><dt>Teléfono</dt><dd>${s.tel}</dd></div></dl><div class="acc"><a class="btn" href="../reservar.html?sede=${s.id}">Reservar en ${s.nombre}</a></div>`; };

const nombres = { fusibles: 'Caja de luz', puerta: 'Puerta', teclado: 'Teclado de la puerta', reloj: 'Reloj', nota: 'Nota', radio: 'Radio', cajon: 'Cajón', precios: 'Precios', regalo: 'Regalo', llave: 'Llave', 'mapa-roma': 'Mapa de Casa Roma', 'mapa-americana': 'Mapa de Casa Americana' };
D.cuartos.forEach(q => { nombres['cuadro-' + q.id] = 'Cuadro: ' + q.nombre; });

/* ---- Qué pasa al tocar cada cosa ---- */
const acciones = {
  async fusibles() {
    if (E.luz) return decir('Esa ya la arreglaste. Gracias, por cierto.');
    E.luz = true; guardar(); S.golpe(); refrescar();
    if (!quieto) for (const n of [0.7, 0, 0.5, 0.1]) { nivel = n; await espera(110); }
    nivel = 1; S.bien(); decir('¡Eso! Ya te veo por la cámara. Date una vuelta por el cuarto. Creo que dejé una nota en el escritorio.');
  },
  nota() { E.nota = true; guardar(); S.clic(); abrir('<h2>Una nota en el escritorio</h2><blockquote>Por si alguien se queda encerrado otra vez: empuja los cuadros, del más fácil al más difícil.<br><br>Inés</blockquote><p>Los cuadros de la pared son los cinco cuartos de Doble Llave. Tócalos para ver qué tan difícil es cada uno.</p>', 'nota', 0.62); },
  llave() { E.llave = true; guardar(); C.llave.visible = false; S.bien(); refrescar(); decir('Una llave chiquita, de latón. ¿Viste alguna cerradura de ese tamaño?'); },
  cajon() {
    if (E.tomada) return abrir('<h2>Un cajón vacío</h2><p>Aquí estaba la lámpara de luz negra. Ya la traes contigo.</p>', 'cajon', 1);
    if (!E.llave && !E.uv) { S.mal(); return abrir('<h2>Cajón con llave</h2><p>No abre. La cerradura es pequeña y de latón. La llave tiene que estar en algún lugar de este cuarto.</p>', 'cajon', 1); }
    E.uv = true; guardar(); S.golpe(); refrescar();
    abrir('<h2>Una lámpara de luz negra</h2><p>El cajón se abre y adentro hay una lámpara morada. Con ella se ve lo que otros equipos escribieron en este cuarto con tinta invisible.</p><div class="acc"><button class="btn" data-uv>Encender la luz negra</button></div>', 'cajon', 1);
  },
  puerta() { acciones.teclado(); },
  teclado() {
    abrir(`<h2>La puerta pide cuatro números</h2><div class="visor" id="visor" role="status" aria-label="Clave">${'<b>·</b>'.repeat(4)}</div><div class="teclas">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button data-n="b" aria-label="Borrar">←</button><button data-n="0">0</button></div><p id="visor-msg">${E.uv ? 'Los puntos debajo de cada número dicen en qué orden van.' : 'Todavía no sabes la clave.'}</p>`, 'teclado', 0.95); clave = '';
  },
  reloj() { abrir('<h2>60 minutos en el reloj</h2><p>Todos los cuartos duran una hora. Tu visita completa toma 90 minutos:</p><dl><div><dt>15 min</dt><dd>Llegan, guardan sus cosas y su anfitrión les cuenta la historia.</dd></div><div><dt>60 min</dt><dd>Juegan. Hay pistas por radio sin límite.</dd></div><div><dt>15 min</dt><dd>Les explicamos lo que faltó y se toman la foto.</dd></div></dl>', 'reloj', 1.7); },
  radio() { abrir('<h2>La radio de Inés</h2><p>En Doble Llave cada equipo tiene un anfitrión que lo sigue por cámara y ayuda por radio cuantas veces quieran. Aquí funciona igual.</p><p>Nadie se queda encerrado de verdad: siempre hay un botón verde que abre la puerta.</p><div class="acc"><button class="btn" data-pista>Pedir una pista</button></div>', 'radio', 0.95); },
  precios() { abrir(`<h2>Mientras más son, menos paga cada quien</h2><table><thead><tr><th>Equipo</th><th>Mar a jue</th><th>Vie a dom</th></tr></thead><tbody>${D.precios.map(p => `<tr><th>${p.min === p.max ? p.min : `${p.min} a ${p.max}`} personas</th><td>${pesos(p.pp - D.descuentoEntreSemana)}</td><td>${pesos(p.pp)}</td></tr>`).join('')}</tbody></table><p>Es por persona e incluye la hora de juego, pistas, casillero y foto.</p><div class="acc"><a class="btn" href="../reservar.html">Reservar</a></div>`, 'precios', 1.45); },
  regalo() { abrir('<h2>Este regalo es para un cumpleaños</h2><p>También recibimos grupos:</p><dl><div><dt>Cumpleaños</dt><dd>Un cuarto y el patio de Casa Roma, $3,400 hasta 8 personas.</dd></div><div><dt>Empresas</dt><dd>Hasta 30 personas al mismo tiempo, $420 por persona.</dd></div><div><dt>Escuelas</dt><dd>Mañanas de martes a viernes, $180 por estudiante.</dd></div></dl><div class="acc"><a class="lk" href="../index.html#grupos">Ver los planes para grupos</a></div>', 'regalo', 1.15); },
  'mapa-roma'() { abrir(fichaSede(0), 'mapa-roma', 1.35); },
  'mapa-americana'() { abrir(fichaSede(1), 'mapa-americana', 1.35); },
};
D.cuartos.forEach(q => { acciones['cuadro-' + q.id] = () => abrir(fichaCuarto(q.id), 'cuadro-' + q.id, 1.05); });

const activar = id => {
  if (saliendo) return;
  if (!E.luz && id !== 'fusibles') { S.clic(); return decir(`Ahí hay algo, pero está muy oscuro. ${id === 'puerta' || id === 'teclado' ? 'Y la puerta no tiene corriente. ' : ''}Busca la caja de luz: tiene un foquito rojo.`); }
  if (id === 'llave' && !C.llave.visible) return;
  S.clic(); acciones[id]();
};

const empujar = async id => {
  const toca = FACIL_A_DIFICIL[E.empujados.length];
  if (id !== toca) {
    E.empujados = []; guardar(); S.mal(); refrescar(); cerrar();
    return decir(E.nota ? 'Ese no seguía. Los cuadros regresaron a su lugar. Empieza otra vez por el más fácil.' : 'Se movió y regresó. Parece que hay que empujarlos en cierto orden. ¿Ya leíste la nota del escritorio?');
  }
  E.empujados.push(id); S.golpe(); refrescar(); guardar(); cerrar();
  if (E.empujados.length < 5) return decir(E.empujados.length === 1 ? 'Clac. Ese se quedó adentro y se prendió su luz. Vas bien.' : `Clac. Llevas ${E.empujados.length} de 5.`);
  E.abierto = true; guardar(); S.bien(); refrescar(); mirar(CASA, centro(C.llave)); decir('¡Se abrió el cuadro de la bóveda! Hay algo colgado atrás.');
};

let clave = '';
const teclear = async n => {
  if (!$('#visor') || saliendo) return;
  if (n === 'b') clave = clave.slice(0, -1); else if (clave.length < 4) clave += n;
  S.clic(); $('#visor').innerHTML = [0, 1, 2, 3].map(i => `<b>${clave[i] ?? '·'}</b>`).join('');
  if (clave.length < 4) return;
  if (clave === CLAVE) return salir();
  S.mal(); $('#visor').classList.add('mal'); $('#visor-msg').textContent = E.vistos.length === 4 ? 'No abre. Revisa el orden: un punto va primero, cuatro puntos al final.' : 'No abre. Todavía te faltan números por encontrar.';
  await espera(550); clave = ''; if ($('#visor')) { $('#visor').classList.remove('mal'); $('#visor').innerHTML = '<b>·</b>'.repeat(4); }
};

async function salir() {
  E.fin = true; saliendo = true; guardar(); uvM = 0; S.puerta(); panel.hidden = true; $('#voz').classList.remove('on'); document.body.classList.add('fin');
  C.afuera.visible = true; mirar(CASA, new THREE.Vector3(0, 1.5, -3)); await espera(quieto ? 100 : 1700);
  meta.set(0, 1.55, -3.6); await espera(quieto ? 100 : 1300); $('#blanco').classList.add('on'); await espera(quieto ? 100 : 900);
  try { localStorage.setItem('dl-cupon', D.cupon.codigo); } catch { /* sin almacenamiento */ }
  const s = Math.round(E.seg), m = Math.floor(s / 60);
  $('#final p.t').textContent = `Te tomó ${m ? `${m} ${m === 1 ? 'minuto' : 'minutos'} y ` : ''}${s % 60} segundos.`; $('#final').hidden = false; $('#final h2').focus();
}

/* ---- Luz negra e inventario ---- */
const alternarUV = () => { E.tomada = true; uvM = uvM ? 0 : 1; S.clic(); refrescar(); if (uvM) { cerrar(); decir(E.vistos.length === 4 ? 'Ya tienes los cuatro números. Van a la puerta.' : `${tactil ? 'Mueve la vista' : 'Mueve la lámpara'} despacio por el cuarto. Hay cuatro números: en las paredes, en el piso y en la puerta.`); } };
function refrescar() {
  $('#i-llave').hidden = !E.llave || E.uv; $('#i-uv').hidden = !E.uv; $('#i-uv').setAttribute('aria-pressed', !!uvM); $('#i-uv span').textContent = uvM ? 'Apagar luz negra' : 'Luz negra';
  $('#i-num').hidden = !E.vistos.length; $('#i-num').innerHTML = [0, 1, 2, 3].map(i => `<b>${E.vistos.includes(i) ? CLAVE[i] : '?'}</b>`).join('');
  $('#i-num').setAttribute('aria-label', 'Números encontrados: ' + [0, 1, 2, 3].map(i => E.vistos.includes(i) ? CLAVE[i] : 'falta').join(', '));
}

/* ---- Pistas: la primera orienta, la segunda voltea hacia el objeto ---- */
let pedidas = {};
const pista = () => {
  const [paso, objeto, a, b] = !E.luz ? ['luz', 'fusibles', 'Primero necesitamos luz. Busca un foquito rojo que parpadea, cerca de la puerta.', 'Ahí está, a la izquierda de la puerta. Tócala para subir la palanca.']
    : !E.abierto ? (E.nota ? ['cuadros', 'cuadro-' + FACIL_A_DIFICIL[E.empujados.length], 'Abre cada cuadro y fíjate en su dificultad. Empieza por el que tiene un solo punto.', `El que sigue es ${D.cuartos.find(q => q.id === FACIL_A_DIFICIL[E.empujados.length]).nombre}. Ábrelo y empújalo.`] : ['nota', 'nota', 'Dejé algo escrito en el escritorio, en la pared contraria a la puerta.', 'Es esa hoja sobre el escritorio. Léela.'])
      : !E.llave ? ['llave', 'llave', 'Mira detrás del cuadro que se abrió.', 'Ahí cuelga una llave. Tómala.']
        : !E.uv ? ['cajon', 'cajon', 'Esa llave es muy chica para la puerta. Piensa en un mueble.', 'El cajón del escritorio. Pruébala ahí.']
          : E.vistos.length < 4 ? ['num' + E.vistos.length, null, uvM ? 'Busca en las paredes, en el tapete y en la puerta. Los números brillan cuando la luz les pega de cerca.' : 'Enciende la luz negra: está abajo, entre tus cosas.', null]
            : ['clave', 'teclado', 'Ya tienes los cuatro números. Los puntos te dicen el orden.', `La clave es ${CLAVE}. Escríbela en el teclado de la puerta.`];
  cerrar(); const n = pedidas[paso] = (pedidas[paso] || 0) + 1;
  if (n === 1) return decir(a);
  if (paso.startsWith('num')) { uvM = 1; refrescar(); const f = C.numeros.find(x => !E.vistos.includes(x.orden)); mirar(CASA, f.o.getWorldPosition(new THREE.Vector3())); return decir('Mira aquí.'); }
  mirar(CASA, centro(C.objetos[objeto])); marcar(objeto); decir(b);
};
let marcado = null, finMarca;
const marcar = id => { marcado = id; clearTimeout(finMarca); finMarca = setTimeout(() => { marcado = null; $('#marca').hidden = true; }, 6000); };

/* ---- Controles ---- */
const vista = $('#vista'), globo = $('#pista-obj');
const enPantalla = e => puntero.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
const bajo = () => { rayo.setFromCamera(puntero, cam); const h = rayo.intersectObjects(C.scene.children, true).find(x => x.object.visible); if (h) hazM.copy(h.point); let o = h?.object; while (o && !o.userData.id) o = o.parent; return o?.userData.id; };
let arrastre = null, movio = false;
vista.onpointerdown = e => { despertarAudio(); arrastre = { x: e.clientX, y: e.clientY, yaw: yawM, pitch: pitchM, id: e.pointerId }; movio = false; vista.setPointerCapture(e.pointerId); enPantalla(e); };
vista.onpointermove = e => {
  enPantalla(e);
  if (arrastre) {
    const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y; if (Math.hypot(dx, dy) > 7) movio = true;
    if (movio && !enfocado && !saliendo) { const k = 0.0042 * (tactil ? 1.35 : 1); yawM = arrastre.yaw + dx * k; pitchM = Math.max(-1.05, Math.min(0.7, arrastre.pitch + dy * k)); $('#ayuda').classList.remove('on'); }
  }
};
vista.onpointerup = () => { if (arrastre && !movio) { const id = bajo(); if (id) activar(id); else cerrar(); } arrastre = null; };
vista.onpointercancel = () => { arrastre = null; };
const girar = s => { cerrar(); yawM = (Math.round(yawM / (Math.PI / 2)) + s) * Math.PI / 2; pitchM = 0; $('#ayuda').classList.remove('on'); };
$('#izq').onclick = () => girar(1); $('#der').onclick = () => girar(-1);
addEventListener('keydown', e => {
  if (saliendo) return;
  if (e.key === 'Escape') cerrar();
  else if ($('#visor') && !panel.hidden && /^\d$/.test(e.key)) teclear(e.key);
  else if ($('#visor') && !panel.hidden && e.key === 'Backspace') teclear('b');
  else if (e.key === 'ArrowLeft') girar(1); else if (e.key === 'ArrowRight') girar(-1);
});
$('#hoja').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.empujar) empujar(b.dataset.empujar); else if (b.dataset.n) teclear(b.dataset.n); else if ('uv' in b.dataset) alternarUV(); else if ('pista' in b.dataset) pista(); };
$('#pedir').onclick = () => { despertarAudio(); pista(); };
$('#i-uv').onclick = alternarUV; $('#i-num').onclick = () => activar('teclado');
$('#i-llave').onclick = () => decir('Es pequeña. No es de la puerta.');
$('#mudo').onclick = e => { mudo = !mudo; e.currentTarget.setAttribute('aria-pressed', mudo); e.currentTarget.textContent = mudo ? 'Activar sonido' : 'Silenciar'; };
$('#otra').onclick = () => { try { sessionStorage.removeItem('dl-cuarto'); } catch { /* nada */ } location.reload(); };
// Lista de objetos para teclado y lectores de pantalla
$('#objetos').innerHTML = Object.keys(C.objetos).filter(id => id !== 'llave').map(id => `<button data-id="${id}">${nombres[id]}</button>`).join('');
$('#objetos').onclick = e => { if (e.target.dataset.id) { despertarAudio(); activar(e.target.dataset.id); } };

const medir = () => { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 0.8 ? 78 : cam.aspect < 1.3 ? 70 : 60; cam.updateProjectionMatrix(); };
addEventListener('resize', medir); medir();

/* ---- Ciclo ---- */
const v = new THREE.Vector3(), w = new THREE.Vector3();
let t0 = performance.now(), prende = quieto ? 1 : 0, puertaA = 0, abiertoA = E.abierto ? 1 : 0, cajonA = E.uv ? 1 : 0, palancaA = E.luz ? 1 : 0, hoverT = 0, guardado = 0;
const paso = dt => {
  const k = quieto ? 1 : 1 - Math.exp(-dt * 5.5), suave = (a, b, r = 5) => quieto ? b : a + (b - a) * (1 - Math.exp(-dt * r));
  if (!saliendo) { E.seg += dt; C.hora(Math.max(0, 3600 - Math.floor(E.seg))); if (E.seg - guardado > 4) { guardado = E.seg; guardar(); } }
  if (!enfocado && !saliendo) meta.copy(dePie(yawM));
  yaw += (yawM - yaw) * k; pitch += (pitchM - pitch) * k; pos.lerp(meta, quieto ? 1 : 1 - Math.exp(-dt * (saliendo ? 1.6 : 4.5)));
  const vaiven = !quieto && !tactil && !enfocado ? 0.05 : 0;
  cam.position.copy(pos); cam.rotation.set(pitch + puntero.y * vaiven * 0.6, yaw - puntero.x * vaiven, 0);
  // Con el panel abierto, el objeto se centra en el espacio libre
  const libre = panel.hidden ? null : panel.getBoundingClientRect(), abajo = libre && libre.width > innerWidth * 0.8;
  corrX = suave(corrX, libre && !abajo ? libre.width / 2 : 0); corrY = suave(corrY, abajo ? libre.height / 2 : 0);
  if (Math.abs(corrX) + Math.abs(corrY) > 0.5) cam.setViewOffset(innerWidth, innerHeight, corrX, corrY, innerWidth, innerHeight); else if (cam.view?.enabled) cam.clearViewOffset();
  cam.updateMatrixWorld();

  if (tactil && !arrastre) puntero.multiplyScalar(0.9); // en pantalla táctil la linterna vuelve al centro
  if ((hoverT += dt) > 0.05) {
    hoverT = 0; const id = bajo(), ver = id && !tactil && !arrastre && panel.hidden && !saliendo && (E.luz || id === 'fusibles');
    vista.style.cursor = ver ? 'pointer' : arrastre ? 'grabbing' : 'grab'; globo.hidden = !ver;
    if (ver) { globo.textContent = nombres[id]; globo.style.transform = `translate(${Math.min(innerWidth - 230, (puntero.x + 1) / 2 * innerWidth + 18)}px, ${(1 - puntero.y) / 2 * innerHeight + 18}px)`; }
  }
  haz.lerp(hazM, quieto ? 1 : 1 - Math.exp(-dt * 12)); C.linterna.position.copy(cam.position).add(v.set(0.12, -0.14, 0).applyQuaternion(cam.quaternion)); C.linterna.target.position.copy(haz);
  prende = E.luz ? 1 : Math.min(1, prende + dt * 1.4); uv = suave(uv, uvM, 7);
  C.iluminar(nivel, uv, prende < 1 ? (Math.sin(prende * 40) > 0 ? prende : 0) : 1);
  if (!E.luz) C.foco.visible = Math.floor(E.seg * 2.5) % 2 === 0; else C.foco.visible = true;

  palancaA = suave(palancaA, E.luz ? 1 : 0, 12); C.palanca.rotation.x = 0.85 - palancaA * 1.7;
  for (const [id, q] of Object.entries(C.cuadros)) { const ya = E.empujados.includes(id) || E.abierto; q.g.position.z = suave(q.g.position.z, ya ? -0.02 : 0, 14); q.led.material.emissiveIntensity = ya ? 2.5 : 0; }
  abiertoA = suave(abiertoA, E.abierto ? 1 : 0, 2.6); C.cuadros.boveda.bisagra.rotation.y = -abiertoA * 1.9; C.llave.visible = E.abierto && !E.llave;
  if (C.llave.visible) C.llave.rotation.z = Math.sin(E.seg * 2) * 0.08;
  cajonA = suave(cajonA, E.uv ? 1 : 0, 4); C.cajon.position.z = 0.3 + cajonA * 0.24; C.lampara.visible = !E.tomada;
  puertaA = suave(puertaA, saliendo ? 1 : 0, 2.2); C.puerta.rotation.y = puertaA * 1.75; C.luzAfuera.intensity = puertaA * 40;

  for (const n of C.numeros) {
    const d = n.o.getWorldPosition(w).distanceTo(haz), cerca = Math.max(0, 1 - Math.max(0, d - 0.35) / 0.75);
    n.o.material.opacity = uv * (n.visto > 0.5 ? Math.max(0.35, cerca) : cerca);
    if (uv > 0.8 && cerca > 0.75 && panel.hidden) { n.visto += dt; if (n.visto > 0.4 && !E.vistos.includes(n.orden)) { E.vistos.push(n.orden); guardar(); S.bien(); refrescar(); decir(E.vistos.length === 4 ? '¡Los cuatro! Ahora a la puerta. Los puntos dicen el orden.' : `Un ${n.n}. Tiene ${n.orden + 1} ${n.orden ? 'puntos' : 'punto'} abajo. ${E.vistos.length} de 4.`); } }
  }
  if (marcado) { centro(C.objetos[marcado]).project(cam); const c = centro(C.objetos[marcado]).project(cam), m = $('#marca'); m.hidden = c.z > 1 || !panel.hidden; m.style.transform = `translate(${(c.x + 1) / 2 * innerWidth}px, ${(1 - c.y) / 2 * innerHeight}px)`; }
  renderer.render(C.scene, cam);
};
renderer.setAnimationLoop(t => { const dt = Math.min(0.1, Math.max(0, (t - t0) / 1000)); t0 = t; paso(dt); });

refrescar(); paso(0);
document.body.classList.add('despierto');
await espera(quieto ? 200 : 1500);
if (!E.luz) decir('¿Me escuchas? Soy Inés. Se cerró la puerta y se fue la luz. Busca la caja de luz: tiene un foquito rojo.', 11);
else decir('Aquí sigues. Vamos donde nos quedamos.');
$('#ayuda').classList.add('on'); setTimeout(() => $('#ayuda').classList.remove('on'), 9000);
window.juego = { activar, empujar, teclear, alternarUV, mirar: girar, paso, estado: () => ({ ...E }) }; // para pruebas
