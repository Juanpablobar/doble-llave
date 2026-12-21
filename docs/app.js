const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const memoria = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } },
};

/* Menú móvil */
const menu = $('.menu'), nav = $('#nav');
const cerrar = () => { nav.classList.remove('on'); menu.setAttribute('aria-expanded', 'false'); };
menu.onclick = () => menu.setAttribute('aria-expanded', nav.classList.toggle('on'));
nav.onclick = e => { if (e.target.closest('a')) cerrar(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('on')) { cerrar(); menu.focus(); } });

/* Comparador de cuartos */
const filtro = $('#filtro');
if (filtro) {
  let n = 4;
  const [menos, mas] = $$('[data-d]', filtro);
  const filtrar = () => {
    let v = 0;
    $('#n').textContent = n;
    menos.disabled = n <= 2; mas.disabled = n >= 8;
    for (const f of $$('.fila')) {
      const d = f.dataset;
      const ok = n >= +d.min && n <= +d.max && (!filtro.ninos.checked || d.ninos === '1') && (!filtro.primera.checked || d.primera === '1') && (!filtro.calma.checked || +d.susto < 2);
      f.hidden = !ok; v += ok;
      $('.btn.color', f).href = `reservar.html?cuarto=${d.id}&gente=${n}`;
    }
    $('#cuenta').textContent = v === 0 ? 'Ningún cuarto cumple con todo. Prueba quitando un filtro.' : v === 1 ? `Hay 1 cuarto para un equipo de ${n}.` : `Hay ${v} cuartos para un equipo de ${n}.`;
  };
  filtro.onsubmit = e => e.preventDefault();
  filtro.onchange = filtrar;
  filtro.onclick = e => {
    const b = e.target.closest('[data-d]');
    if (b) { n = Math.min(8, Math.max(2, n + +b.dataset.d)); filtrar(); }
  };
  filtrar();
}

/* Candado */
const candado = $('#candado');
if (candado) {
  const clave = [2, 4, 3], num = [0, 0, 0], outs = $$('output', candado), msg = $('#msg');
  // Conserva los números mientras se visitan las páginas de los cuartos
  (memoria.get('dl-candado') || '').split('').forEach((x, i) => { if (i < 3 && /\d/.test(x)) { num[i] = +x; outs[i].textContent = x; } });
  candado.onclick = e => {
    const b = e.target.closest('[data-i]');
    if (b) {
      const i = +b.dataset.i;
      num[i] = (num[i] + +b.dataset.d + 10) % 10;
      outs[i].textContent = num[i];
      memoria.set('dl-candado', num.join(''));
      return;
    }
    if (!e.target.closest('#abrir')) return;
    const bien = num.filter((x, i) => x === clave[i]).length;
    candado.classList.remove('no', 'abierto');
    if (bien === 3) {
      memoria.set('dl-cupon', 'CERROJO');
      candado.classList.add('abierto');
      msg.innerHTML = '¡Abierto! Tu código es <b>CERROJO</b> y ya está puesto en <a href="reservar.html">tu reserva</a>.';
      return;
    }
    msg.textContent = bien ? `Todavía no. Llevas ${bien} de 3 números en su lugar.` : 'Todavía no. Vuelve a leer con calma.';
    void candado.offsetWidth; // reinicia la animación
    candado.classList.add('no');
  };
}

/* Reserva */
const form = $('#reserva');
if (form) {
  const D = JSON.parse($('#datos').textContent), q = new URLSearchParams(location.search);
  const cuarto = id => D.cuartos.find(c => c.id === id), sede = id => D.sedes.find(s => s.id === id);
  const opcion = (name, v) => $$(`input[name=${name}]`, form).find(i => i.value === String(v));
  const marca = (name, v) => { const i = opcion(name, v); if (i) i.checked = true; return !!i; };
  const val = name => form.elements[name]?.value || '';
  const pesos = x => '$' + x.toLocaleString('es-MX');
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fecha = s => new Date(s + 'T12:00');

  // Los próximos 14 días abiertos (los lunes no se abre)
  const dias = [], hoy = new Date();
  for (let i = 0; dias.length < 14; i++) {
    const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i, 12);
    if (d.getDay() !== 1 && !(i === 0 && hoy.getHours() >= 20)) dias.push(d);
  }
  $('#dias').innerHTML = dias.map(d => `<label><input type="radio" name="dia" value="${iso(d)}"><span><em>${cap(d.toLocaleDateString('es-MX', { weekday: 'short' }))}</em><b>${d.getDate()}</b><em>${d.toLocaleDateString('es-MX', { month: 'short' })}</em></span></label>`).join('');

  marca('sede', q.get('sede')) || marca('sede', 'roma');
  marca('cuarto', q.get('cuarto')) || marca('cuarto', 'tranvia');
  marca('gente', q.get('gente')) || marca('gente', 4);
  marca('dia', iso(dias.find(d => d.getDay() === 6)));
  if (memoria.get('dl-cupon')) form.elements.cupon.value = D.cupon.codigo;

  // Disponibilidad de ejemplo: siempre la misma para cada casa, cuarto, día y hora
  const ocupado = k => {
    let h = 7;
    for (const ch of k) { h = Math.imul(h ^ ch.charCodeAt(0), 0x9e3779b1); h ^= h >>> 13; }
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
    return ((h ^ (h >>> 13)) >>> 0) % 10 < 3;
  };
  let ultima = '';
  const horas = () => {
    const k = [val('sede'), val('cuarto'), val('dia')].join('|');
    if (k === ultima) return;
    ultima = k;
    const antes = val('hora'), d = fecha(val('dia')), finde = [0, 6].includes(d.getDay()), out = [];
    for (let m = finde ? 600 : 780; m <= 1230; m += 90) {
      const h = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
      const paso = iso(d) === iso(hoy) && m <= hoy.getHours() * 60 + hoy.getMinutes() + 30;
      const no = paso || ocupado(k + h);
      out.push(`<label><input type="radio" name="hora" value="${h}"${no ? ' disabled' : h === antes ? ' checked' : ''}><span><b>${h}</b><em>${paso ? 'Ya pasó' : no ? 'Ocupado' : 'Libre'}</em></span></label>`);
    }
    $('#horas').innerHTML = out.join('') + (out.every(o => o.includes(' disabled')) ? '<p style="grid-column:1/-1">Este día ya está lleno. Prueba con otra fecha.</p>' : '');
  };

  const actualizar = () => {
    // Un cuarto que no existe en la casa elegida se deshabilita y se pasa al primero disponible
    for (const i of $$('input[name=cuarto]', form)) {
      const em = $('em', i.nextElementSibling), en = cuarto(i.value).sedes;
      em.dataset.t ||= em.textContent;
      i.disabled = !en.includes(val('sede'));
      em.textContent = i.disabled ? `Solo en ${sede(en[0]).nombre}` : em.dataset.t;
    }
    if ($('input[name=cuarto]:checked', form).disabled) $('input[name=cuarto]:not(:disabled)', form).checked = true;
    const c = cuarto($('input[name=cuarto]:checked', form).value);
    const g = Math.min(c.max, Math.max(c.min, +$('input[name=gente]:checked', form).value));
    for (const i of $$('input[name=gente]', form)) i.disabled = +i.value < c.min || +i.value > c.max;
    marca('gente', g);
    horas();

    const d = fecha(val('dia')), base = D.precios.find(p => g >= p.min && g <= p.max).pp;
    const pp = base - ([2, 3, 4].includes(d.getDay()) ? D.descuentoEntreSemana : 0);
    const cod = val('cupon').trim().toUpperCase(), ok = cod === D.cupon.codigo;
    const desc = ok ? Math.round(pp * g * D.cupon.pct / 100) : 0, total = pp * g - desc;
    const f = cap(d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }));
    const filas = [['Casa', sede(val('sede')).nombre], ['Cuarto', c.nombre], ['Día', f], ['Hora', val('hora') || 'Elige un horario'], ['Equipo', `${g} personas`], ['Por persona', pesos(pp)]];
    if (desc) filas.push([`Descuento ${D.cupon.pct}%`, '−' + pesos(desc)]);
    $('#res').innerHTML = filas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    $('#total').textContent = pesos(total);
    $('#anticipo').textContent = `Apartas con ${pesos(Math.round(total * .3))} y pagas el resto al llegar.`;
    $('#cup-msg').textContent = ok ? 'Código aplicado.' : cod.length >= 6 ? 'Ese código no existe. Hay uno escondido en el candado de la portada.' : '';
    $('#err').textContent = '';
    return { c, g, f, total };
  };

  form.oninput = actualizar;
  form.onsubmit = e => {
    e.preventDefault();
    const equipo = val('equipo').trim();
    if (!val('hora')) {
      $('#err').textContent = 'Falta elegir un horario.';
      ($('input[name=hora]:not(:disabled)', form) || $('input[name=dia]:checked', form)).focus();
      return;
    }
    if (!equipo) { $('#err').textContent = 'Falta el nombre de su equipo.'; form.elements.equipo.focus(); return; }
    const t = actualizar(), s = sede(val('sede')), listo = $('#listo');
    listo.innerHTML = `<h1 id="listo-t"></h1><p class="lead">Así se vería tu confirmación. Como es una demostración, no guardamos la reserva.</p>
      <div class="boleto"><i></i><div><h2>${t.c.nombre}</h2><dl>
        <div><dt>Cuándo</dt><dd>${t.f}, ${val('hora')}. Lleguen 10 minutos antes.</dd></div>
        <div><dt>Dónde</dt><dd>${s.nombre}, ${s.dir}, ${s.ciudad}</dd></div>
        <div><dt>Equipo</dt><dd>${t.g} personas, desde ${t.c.edad} años</dd></div>
        <div><dt>Total</dt><dd>${pesos(t.total)}</dd></div></dl></div></div>
      <p class="acc"><button type="button" class="btn">Cambiar algo</button><a class="lk" href="sitio.html">Volver a la portada</a></p>`;
    $('#listo-t').textContent = `Listo, ${equipo}. Los esperamos.`; // texto del usuario: nunca como HTML
    $('.boleto i', listo).replaceWith($('input[name=cuarto]:checked + span .scene', form).cloneNode(true));
    const ver = v => { listo.hidden = !v; form.hidden = v; $('.r-cab').hidden = v; scrollTo({ top: 0, behavior: 'instant' }); };
    $('button', listo).onclick = () => { ver(false); $('input[name=sede]:checked', form).focus({ preventScroll: true }); };
    ver(true);
    listo.focus({ preventScroll: true });
  };
  actualizar();
}
