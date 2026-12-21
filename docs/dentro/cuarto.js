// Construye el cuarto en 3D: muros, muebles, luces y objetos que se pueden tocar.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const AZUL = '#3a50f0', LUZ = '#ff9b42', TINTA = '#12173d';
const unsplash = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export async function crearCuarto(renderer, datos) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#05060f');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.02;

  /* ---- Texturas ---- */
  const loader = new THREE.TextureLoader().setCrossOrigin('anonymous');
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const cargar = async (url, color = true) => {
    try {
      const t = await loader.loadAsync(url);
      if (color) t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
      t.anisotropy = aniso;
      return t;
    } catch { return null; } // sin la foto, el objeto se ve con su color base
  };
  const [yeso, tablones, madera, claro, ...resto] = await Promise.all([
    cargar(unsplash('1533628635777-112b2239b1c7', 1600)), cargar(unsplash('1585773818428-b50bebdc2344')),
    cargar(unsplash('1576092762791-dd9e2220abd1')), cargar(unsplash('1564512533667-015a90133f04', 900)),
    ...datos.cuartos.map(q => cargar(q.foto)), cargar('../img/mapa-roma.svg'), cargar('../img/mapa-americana.svg'),
    document.fonts.load('700 40px Rubik'), document.fonts.load('500 40px Rubik'),
  ]);
  const fotos = resto.slice(0, datos.cuartos.length), mapas = resto.slice(datos.cuartos.length, datos.cuartos.length + 2);
  const repetir = (t, x, y) => { if (!t) return null; const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };

  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
  const conFoto = (color, t, x, y, o = {}) => { const m = repetir(t, x, y); return mat(color, { map: m, bumpMap: m, bumpScale: 1.2, ...o }); };
  const laton = mat('#c99a45', { metalness: 1, roughness: 0.32 }), acero = mat('#8b93a6', { metalness: 0.9, roughness: 0.42 }), negro = mat('#14151c', { roughness: 0.5 });

  const caja = (w, h, d, m, x = 0, y = 0, z = 0, r = 0) => {
    const g = r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);
    const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o;
  };
  const plano = (w, h, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.receiveShadow = true; return o; };
  const cilindro = (a, b, h, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 32), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const lienzo = (w, h, dibuja) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.textBaseline = 'middle'; dibuja(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    return { t, g, w, h, dibuja: f => { f(g, w, h); t.needsUpdate = true; } };
  };
  const objetos = {};
  const tocable = (id, grupo) => { grupo.userData.id = id; objetos[id] = grupo; return grupo; };

  /* ---- Muros. Cada uno es un grupo que mira al centro: x a lo largo, y hacia arriba ---- */
  const muro = (giro, conPuerta = false) => {
    const g = new THREE.Group();
    g.position.set(-Math.sin(giro) * 3, 0, -Math.cos(giro) * 3); g.rotation.y = giro; scene.add(g);
    const pared = (w, h, x, y) => g.add(plano(w, h, conFoto(AZUL, yeso, w / 3.6, h / 2.6, { roughness: 0.92, bumpScale: 5 }), x, y));
    const zoclo = (w, x) => {
      g.add(caja(w, 0.92, 0.03, conFoto('#1f2a8a', tablones, w / 2.2, 0.5, { roughness: 0.5, bumpScale: 4, map: null }), x, 0.46, 0.015));
      g.add(caja(w, 0.06, 0.07, mat('#e9ecff', { roughness: 0.5 }), x, 0.95, 0.035));
      g.add(caja(w, 0.12, 0.055, mat('#e9ecff', { roughness: 0.5 }), x, 0.06, 0.028));
    };
    if (conPuerta) { pared(2.42, 3, -1.79, 1.5); pared(2.42, 3, 1.79, 1.5); pared(1.16, 0.76, 0, 2.62); zoclo(2.32, -1.84); zoclo(2.32, 1.84); } else { pared(6, 3, 0, 1.5); zoclo(6, 0); }
    return g;
  };
  const norte = muro(0, true), este = muro(-Math.PI / 2), sur = muro(Math.PI), oeste = muro(Math.PI / 2);

  const piso = plano(6, 6, conFoto('#c9a184', tablones, 1.8, 1.4, { roughness: 0.55, bumpScale: 2 })); piso.rotation.x = -Math.PI / 2; scene.add(piso);
  const techo = plano(6, 6, conFoto('#cfd4ee', yeso, 2, 2), 0, 3, 0); techo.rotation.x = Math.PI / 2; scene.add(techo);
  [-1.5, 1.5].forEach(z => scene.add(caja(6, 0.16, 0.2, conFoto('#8a6a50', madera, 3, 0.2), 0, 2.92, z)));

  const tapete = lienzo(1024, 640, (g, w, h) => {
    g.fillStyle = '#efe2cb'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d2541f'; g.lineWidth = 26; g.strokeRect(44, 44, w - 88, h - 88);
    g.strokeStyle = '#2b3fe0'; g.lineWidth = 8; g.strokeRect(84, 84, w - 168, h - 168);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '60,30,10'},.07)`; g.fillRect(Math.random() * w, Math.random() * h, 7, 2); }
  });
  const alfombra = plano(2.7, 1.7, mat('#fff', { map: tapete.t, roughness: 1 }), 0, 0.008, -1.05); alfombra.rotation.x = -Math.PI / 2; scene.add(alfombra);

  /* ---- Norte: puerta, reloj, teclado y caja de fusibles ---- */
  const marco = mat('#f3f1ea', { roughness: 0.5 });
  norte.add(caja(0.09, 2.3, 0.16, marco, -0.62, 1.15, 0.02), caja(0.09, 2.3, 0.16, marco, 0.62, 1.15, 0.02), caja(1.33, 0.09, 0.16, marco, 0, 2.28, 0.02));
  const puerta = tocable('puerta', new THREE.Group()); puerta.position.set(-0.57, 0, -0.03);
  const pintura = conFoto('#ff8a2e', claro, 0.8, 1.2, { roughness: 0.5, bumpScale: 1.5 });
  puerta.add(caja(1.14, 2.23, 0.06, pintura, 0.57, 1.115, 0));
  for (const [y, h] of [[1.62, 0.86], [0.62, 0.86]]) for (const x of [0.32, 0.82]) puerta.add(caja(0.38, h, 0.03, pintura, x, y, 0.036, 0.012), caja(0.28, h - 0.1, 0.03, pintura, x, y, 0.05, 0.012));
  const perilla = new THREE.Mesh(new THREE.SphereGeometry(0.042, 32, 24), laton); perilla.position.set(1.05, 1.08, 0.1); perilla.castShadow = true;
  const chapa = cilindro(0.05, 0.05, 0.02, laton, 1.05, 1.08, 0.04); chapa.rotation.x = Math.PI / 2; puerta.add(perilla, chapa); norte.add(puerta);
  const afuera = plano(9, 12, new THREE.MeshBasicMaterial({ color: '#fff3dc', toneMapped: false }), 0, 1.5, -1.6); afuera.visible = false; norte.add(afuera);
  const luzAfuera = new THREE.PointLight('#ffe2b0', 0, 9, 1.4); luzAfuera.position.set(0, 1.6, -0.9); norte.add(luzAfuera);

  const pantalla = lienzo(512, 160, () => {});
  const reloj = tocable('reloj', new THREE.Group()); reloj.position.set(0, 2.6, 0.05);
  reloj.add(caja(0.98, 0.34, 0.08, negro, 0, 0, 0, 0.03), plano(0.9, 0.27, new THREE.MeshBasicMaterial({ map: pantalla.t, toneMapped: false }), 0, 0, 0.042)); norte.add(reloj);
  let ultimo = '';
  const hora = s => { const x = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; if (x === ultimo) return; ultimo = x; pantalla.dibuja((g, w, h) => { g.fillStyle = '#0b0c14'; g.fillRect(0, 0, w, h); g.font = '700 132px Rubik, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ff9b42'; g.fillText(x, w / 2, h / 2 + 8); }); };
  hora(3600);

  const teclado = tocable('teclado', new THREE.Group()); teclado.position.set(0.98, 1.36, 0.03);
  teclado.add(caja(0.2, 0.3, 0.05, acero, 0, 0, 0, 0.015), caja(0.15, 0.05, 0.01, mat('#0b0c14', { emissive: '#ff9b42', emissiveIntensity: 0.15 }), 0, 0.1, 0.027));
  for (let i = 0; i < 12; i++) teclado.add(caja(0.036, 0.034, 0.014, mat('#e9ecff', { roughness: 0.4 }), (i % 3 - 1) * 0.05, 0.035 - Math.floor(i / 3) * 0.044, 0.03, 0.005));
  norte.add(teclado);

  const fusibles = tocable('fusibles', new THREE.Group()); fusibles.position.set(-1.6, 1.5, 0.07);
  const aviso = lienzo(512, 128, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.fillStyle = '#12173d'; g.font = '700 74px Rubik, sans-serif'; g.textAlign = 'center'; g.fillText('LUZ', w / 2, h / 2 + 5); });
  fusibles.add(caja(0.42, 0.6, 0.13, acero, 0, 0, 0, 0.02), plano(0.3, 0.075, mat('#fff', { map: aviso.t }), 0, 0.21, 0.067), caja(0.12, 0.3, 0.02, negro, 0, -0.06, 0.067, 0.008));
  const palanca = new THREE.Group(); palanca.position.set(0, -0.06, 0.08); palanca.rotation.x = 0.85;
  const mango = cilindro(0.014, 0.014, 0.16, acero, 0, 0, 0.08); mango.rotation.x = Math.PI / 2;
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.036, 24, 16), mat('#e02b2b', { roughness: 0.3 })); bola.position.z = 0.17; palanca.add(mango, bola); fusibles.add(palanca);
  const foco = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 12), new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false })); foco.position.set(0.15, 0.12, 0.07); fusibles.add(foco); norte.add(fusibles);

  /* ---- Este: los cinco cuartos en cuadros ---- */
  const sitios = [[-1.5, 2.17], [0, 2.17], [1.5, 2.17], [-0.75, 1.42], [0.75, 1.42]]; // en desorden a propósito
  const orden = ['cine', 'submarino', 'boveda', 'botica', 'tranvia'];
  const cuadros = {};
  orden.forEach((id, i) => {
    const k = datos.cuartos.findIndex(q => q.id === id), q = datos.cuartos[k], [x, y] = sitios[i];
    const bisagra = new THREE.Group(); bisagra.position.set(x - 0.5, y, 0.035);
    const g = tocable('cuadro-' + id, new THREE.Group()); g.position.x = 0.5;
    const m = conFoto('#7a5a42', madera, 0.8, 0.15, { roughness: 0.45 });
    g.add(caja(1, 0.045, 0.05, m, 0, 0.29, 0), caja(1, 0.045, 0.05, m, 0, -0.29, 0), caja(0.045, 0.625, 0.05, m, -0.4775, 0, 0), caja(0.045, 0.625, 0.05, m, 0.4775, 0, 0));
    const f = plano(0.92, 0.545, mat(fotos[k] ? '#fff' : q.color, { map: fotos[k], roughness: 0.95, envMapIntensity: 0 }), 0, 0, 0.012);
    if (fotos[k]) { fotos[k].wrapS = fotos[k].wrapT = THREE.ClampToEdgeWrapping; fotos[k].repeat.set(1, 0.948); fotos[k].offset.set(0, 0.026); }
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.016, 16, 12), new THREE.MeshStandardMaterial({ color: '#2a2d3d', emissive: '#49e07c', emissiveIntensity: 0 })); led.position.set(0, 0.292, 0.03);
    g.add(caja(0.95, 0.58, 0.01, negro, 0, 0, -0.01), f, led); bisagra.add(g); este.add(bisagra);
    cuadros[id] = { bisagra, led, g };
  });
  // Detrás de la bóveda hay un nicho con la llave
  const [bx, by] = sitios[orden.indexOf('boveda')];
  este.add(plano(0.6, 0.38, mat('#090a12', { roughness: 1 }), bx, by, 0.012));
  const llave = tocable('llave', new THREE.Group()); llave.position.set(bx, by + 0.03, 0.05); llave.visible = false;
  for (const x of [-0.032, 0.032]) { const aro = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 12, 32), laton); aro.position.set(x, 0.05, 0); llave.add(aro); }
  llave.add(caja(0.016, 0.17, 0.012, laton, 0, -0.045, 0), caja(0.045, 0.016, 0.012, laton, 0.024, -0.08, 0), caja(0.036, 0.016, 0.012, laton, 0.02, -0.115, 0)); llave.scale.setScalar(1.35);
  llave.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.28, 0.02), new THREE.MeshBasicMaterial({ visible: false }))); este.add(llave);

  /* ---- Sur: escritorio con radio, nota y cajón; precios en el muro ---- */
  const tablero = conFoto('#d3a57f', madera, 1, 0.5, { roughness: 0.45 }), cuerpo = conFoto('#a77b5a', madera, 0.5, 0.5, { roughness: 0.55 });
  const mesa = new THREE.Group(); mesa.position.set(0, 0, 0.42); sur.add(mesa);
  mesa.add(caja(1.8, 0.05, 0.72, tablero, 0, 0.77, 0, 0.012), caja(0.05, 0.75, 0.62, cuerpo, -0.82, 0.375, 0), caja(0.05, 0.75, 0.62, cuerpo, 0.82, 0.375, 0), caja(1.6, 0.34, 0.03, cuerpo, 0, 0.55, -0.28));
  mesa.add(caja(0.5, 0.75, 0.6, cuerpo, 0.56, 0.37, -0.005));
  mesa.add(caja(0.44, 0.36, 0.02, tablero, 0.56, 0.24, 0.3, 0.006), caja(0.12, 0.018, 0.03, laton, 0.56, 0.32, 0.32, 0.006));
  const cajon = tocable('cajon', new THREE.Group()); cajon.position.set(0.56, 0.6, 0.3);
  cajon.add(caja(0.44, 0.22, 0.02, tablero, 0, 0, 0, 0.006), caja(0.4, 0.015, 0.4, cuerpo, 0, -0.09, -0.21), caja(0.015, 0.16, 0.4, cuerpo, -0.2, -0.02, -0.21), caja(0.015, 0.16, 0.4, cuerpo, 0.2, -0.02, -0.21));
  const ojo = cilindro(0.02, 0.02, 0.012, laton, 0, 0.02, 0.012); ojo.rotation.x = Math.PI / 2; const rendija = caja(0.006, 0.018, 0.004, negro, 0, 0.018, 0.019); cajon.add(ojo, rendija); mesa.add(cajon);
  const lampara = new THREE.Group(); lampara.position.set(0, -0.055, -0.11); lampara.rotation.z = Math.PI / 2; lampara.rotation.y = 0.2;
  const cabeza = cilindro(0.032, 0.026, 0.06, negro, 0, -0.11, 0), lente = cilindro(0.028, 0.028, 0.006, new THREE.MeshBasicMaterial({ color: '#8b5cff' }), 0, -0.142, 0);
  lampara.add(cilindro(0.022, 0.022, 0.17, mat('#5b2fe0', { roughness: 0.35 }), 0, 0, 0), cabeza, lente); cajon.add(lampara);

  const radio = tocable('radio', new THREE.Group()); radio.position.set(-0.5, 0.795, 0.04); radio.rotation.y = 0.3;
  const amarillo = mat('#ffb52e', { roughness: 0.45 });
  radio.add(caja(0.13, 0.25, 0.065, amarillo, 0, 0.125, 0, 0.018), caja(0.1, 0.07, 0.01, negro, 0, 0.19, 0.031, 0.004), cilindro(0.011, 0.014, 0.2, negro, -0.042, 0.34, 0), cilindro(0.016, 0.016, 0.03, negro, 0.036, 0.262, 0));
  for (let i = 0; i < 5; i++) radio.add(caja(0.085, 0.007, 0.006, negro, 0, 0.055 + i * 0.018, 0.033));
  const luzRadio = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 8), new THREE.MeshBasicMaterial({ color: '#49e07c', toneMapped: false })); luzRadio.position.set(0.045, 0.24, 0.034); radio.add(luzRadio); mesa.add(radio);

  const papel = lienzo(512, 660, (g, w, h) => {
    g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b9c6ee'; g.lineWidth = 2; for (let y = 110; y < h; y += 52) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#1d2a8c'; g.font = '500 40px "Segoe Print", "Bradley Hand", cursive'; ['Por si alguien se', 'queda encerrado', 'otra vez: empuja', 'los cuadros, del', 'más fácil al', 'más difícil.', '', '       Inés'].forEach((l, i) => g.fillText(l, 50, 92 + i * 52));
  });
  const nota = tocable('nota', new THREE.Group()); nota.position.set(-0.08, 0.798, 0.14); nota.rotation.set(-Math.PI / 2, 0, 0.12); nota.add(plano(0.24, 0.31, mat('#fff', { map: papel.t, side: THREE.DoubleSide }))); mesa.add(nota);

  const flexo = new THREE.Group(); flexo.position.set(0.62, 0.795, -0.12);
  const verde = mat('#0d7a5c', { roughness: 0.35, metalness: 0.2 });
  const brazo = cilindro(0.01, 0.01, 0.36, laton, -0.05, 0.18, 0); brazo.rotation.z = 0.28;
  const pantallita = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.12, 0.12, 32, 1, true), mat('#0d7a5c', { side: THREE.DoubleSide, roughness: 0.35 })); pantallita.position.set(-0.12, 0.37, 0.02); pantallita.rotation.z = -0.3; pantallita.castShadow = true;
  const bombilla = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshBasicMaterial({ color: '#221a10' })); bombilla.position.set(-0.13, 0.34, 0.02); flexo.add(cilindro(0.08, 0.09, 0.025, verde, 0, 0.012, 0), brazo, pantallita, bombilla); mesa.add(flexo);

  const pizarra = lienzo(1024, 660, (g, w, h) => {
    g.fillStyle = '#17231f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,255,255,.012)'; g.fillRect(Math.random() * w - 200, Math.random() * h, 700, 60); }
    g.fillStyle = '#ffd56b'; g.font = '700 62px Rubik, sans-serif'; g.fillText('Precio por persona', 60, 78);
    g.font = '500 32px Rubik, sans-serif'; g.fillStyle = '#c9d8d0'; g.textAlign = 'right'; g.fillText('mar a jue', 720, 156); g.fillText('vie a dom', 960, 156);
    datos.precios.forEach((p, i) => { const y = 222 + i * 80; g.textAlign = 'left'; g.font = '500 46px Rubik, sans-serif'; g.fillStyle = '#fff'; g.fillText(p.min === p.max ? `${p.min} personas` : `${p.min} a ${p.max} personas`, 60, y); g.textAlign = 'right'; g.font = '700 52px Rubik, sans-serif'; g.fillText('$' + (p.pp - datos.descuentoEntreSemana), 720, y); g.fillText('$' + p.pp, 960, y); });
  });
  const precios = tocable('precios', new THREE.Group()); precios.position.set(0, 1.72, 0.03);
  precios.add(caja(1.42, 0.94, 0.04, conFoto('#c08d62', madera, 1, 0.4), 0, 0, 0, 0.01), plano(1.33, 0.857, mat('#fff', { map: pizarra.t, roughness: 0.95 }), 0, 0, 0.022)); sur.add(precios);

  /* ---- Oeste: mapas de las dos casas, baúl y regalo ---- */
  mapas.forEach((t, i) => {
    const g = tocable(i ? 'mapa-americana' : 'mapa-roma', new THREE.Group()); g.position.set(i ? 1.35 : -1.35, 1.72, 0.03);
    const rotulo = lienzo(1240, 100, (c, w, h) => { c.fillStyle = TINTA; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 58px Rubik, sans-serif'; c.textAlign = 'center'; c.fillText(datos.sedes[i].nombre, w / 2, h / 2 + 4); });
    g.add(caja(1.32, 0.76, 0.035, mat('#f3f1ea', { roughness: 0.5 }), 0, 0, 0, 0.01), plano(1.24, 0.568, mat(t ? '#fff' : '#dfe5ff', { map: t }), 0, 0.058, 0.02), plano(1.24, 0.1, mat('#fff', { map: rotulo.t }), 0, -0.295, 0.02)); oeste.add(g);
  });
  const baul = conFoto('#94684a', tablones, 0.6, 0.3, { roughness: 0.6 });
  oeste.add(caja(1.1, 0.5, 0.5, baul, 0, 0.25, 0.34, 0.02), caja(1.13, 0.07, 0.53, baul, 0, 0.52, 0.34, 0.02), ...[-0.4, 0.4].map(x => caja(0.05, 0.575, 0.55, laton, x, 0.285, 0.34, 0.004)));
  const regalo = tocable('regalo', new THREE.Group()); regalo.position.set(0.02, 0.555, 0.34); regalo.rotation.y = 0.35;
  const cinta = mat('#fff3dc', { roughness: 0.35 }), rojo = mat('#d92c53', { roughness: 0.45 });
  regalo.add(caja(0.3, 0.2, 0.3, rojo, 0, 0.1, 0, 0.008), caja(0.32, 0.05, 0.32, rojo, 0, 0.215, 0, 0.008), caja(0.045, 0.245, 0.326, cinta, 0, 0.122, 0), caja(0.326, 0.245, 0.045, cinta, 0, 0.122, 0));
  for (const s of [-1, 1]) { const lazo = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 10, 28), cinta); lazo.position.set(s * 0.05, 0.28, 0); lazo.rotation.y = 0.4 * s; lazo.scale.y = 0.75; lazo.castShadow = true; regalo.add(lazo); } oeste.add(regalo);

  /* ---- Números que solo se ven con luz negra ---- */
  const numeros = [];
  const numero = (n, puntos, padre, w, x, y, z, rx = 0) => {
    const l = lienzo(512, 512, (g, a) => {
      g.strokeStyle = g.fillStyle = '#d6ff4a'; g.shadowColor = '#8dff2a'; g.shadowBlur = 34; g.lineCap = 'round'; g.textAlign = 'center'; g.font = '800 330px Rubik, sans-serif'; g.fillText(n, a / 2, 215);
      for (let i = 0; i < puntos; i++) { g.beginPath(); g.arc(a / 2 + (i - (puntos - 1) / 2) * 74, 430, 22, 0, 7); g.fill(); }
    });
    const o = plano(w, w, new THREE.MeshBasicMaterial({ map: l.t, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }), x, y, z);
    o.rotation.x = rx; o.receiveShadow = false; o.raycast = () => {}; padre.add(o); numeros.push({ n, orden: puntos - 1, o, visto: 0 });
  };
  numero('7', 1, oeste, 0.72, 0, 1.75, 0.012);
  numero('2', 2, scene, 0.8, 0, 0.014, -1.05, -Math.PI / 2);
  numero('9', 3, sur, 0.72, -1.55, 1.75, 0.012);
  numero('4', 4, puerta, 0.6, 0.57, 1.6, 0.075);

  /* ---- Luces ---- */
  const cordon = cilindro(0.006, 0.006, 0.62, negro, 0, 2.69, -0.4);
  const campana = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.26, 0.2, 48, 1, true), mat(LUZ, { side: THREE.DoubleSide, roughness: 0.35 })); campana.position.set(0, 2.32, -0.4);
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), new THREE.MeshBasicMaterial({ color: '#221a10' })); bulbo.position.set(0, 2.25, -0.4); scene.add(cordon, campana, bulbo);
  const principal = new THREE.SpotLight('#ffd9a3', 0, 0, 1.25, 0.75, 1.5); principal.position.set(0, 2.24, -0.4); principal.target.position.set(0, 0, -0.4);
  principal.castShadow = true; principal.shadow.mapSize.set(1024, 1024); principal.shadow.bias = -0.0006; principal.shadow.normalBias = 0.02; principal.shadow.camera.near = 0.1;
  const relleno = new THREE.PointLight('#ffe6c4', 0, 0, 1.2); relleno.position.set(0, 2.05, 0.2);
  const galeria = new THREE.SpotLight('#fff0d8', 0, 0, 0.95, 0.9, 1.4); galeria.position.set(0.9, 2.85, 0); galeria.target.position.set(3, 1.6, 0);
  const deMesa = new THREE.PointLight('#ffc98a', 0, 3, 1.6); deMesa.position.set(-0.45, 1.1, 2.5);
  const ambiente = new THREE.HemisphereLight('#aab6ff', '#6b4a35', 0.05);
  const linterna = new THREE.SpotLight('#fff4de', 0, 0, 0.36, 0.75, 1.3); linterna.castShadow = true; linterna.shadow.mapSize.set(1024, 1024); linterna.shadow.bias = -0.0008; linterna.shadow.normalBias = 0.02; linterna.shadow.camera.near = 0.15;
  scene.add(principal, principal.target, relleno, galeria, galeria.target, deMesa, ambiente, linterna, linterna.target);

  // nivel: 0 a oscuras, 1 encendido. uv: 0 a 1.
  const iluminar = (nivel, uv, prende) => {
    const n = nivel * (1 - uv * 0.96);
    principal.intensity = 26 * n; relleno.intensity = 5.5 * n; galeria.intensity = 11 * n; deMesa.intensity = 2.2 * n;
    ambiente.intensity = 0.05 + 0.75 * n + uv * 0.35; ambiente.color.set(uv > 0.5 ? '#6a4dff' : '#aab6ff');
    scene.environmentIntensity = 0.02 + 0.3 * n;
    linterna.intensity = (uv > 0.5 ? 22 : 34) * Math.max(uv, 1 - nivel) * prende; linterna.color.set(uv > 0.5 ? '#6b3bff' : '#fff4de'); linterna.castShadow = linterna.intensity > 0.5;
    bulbo.material.color.set(n > 0.4 ? '#fff1cf' : '#221a10'); bombilla.material.color.set(n > 0.4 ? '#ffe2ad' : '#221a10');
    foco.material.color.set(nivel > 0.5 ? '#49e07c' : '#ff2a2a');
  };
  return { scene, objetos, cuadros, puerta, afuera, luzAfuera, palanca, cajon, lampara, llave, numeros, linterna, foco, iluminar, hora };
}
