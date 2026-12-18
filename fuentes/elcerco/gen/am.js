/* ===================== RADIO AM/FM (radio de la cocina) ===================== */
const BANDAS = {
  FM: { min: 88, step: 0.1, n: 200, u: 'MHz', bw: 0.18, dec: 1 },
  AM: { min: 530, step: 10, n: 117, u: 'kHz', bw: 14, dec: 0 }
};
const AMX = { ready: false, timer: null, next: 0, deg: 0, n: 0, words: 0, K: null, opt: null };

function amState() { if (!S.am) S.am = { on: false, b: 'FM', i: { FM: 27, AM: 2 }, vol: 55, vistas: [], abierta: false, noto: false }; return S.am; }
function amFreq(b, i) { const B = BANDAS[b]; return +(B.min + i * B.step).toFixed(B.dec); }
function amEval() {
  const a = amState(), f = amFreq(a.b, a.i[a.b]), B = BANDAS[a.b]; let best = null, e = 0;
  ESTACIONES.forEach((s) => { if (s.b !== a.b) return; const p = Math.max(0, 1 - Math.abs(f - s.f) / B.bw) * s.fz; if (p > e) { e = p; best = s; } });
  return { s: best, e, f };
}
function amAlerta() { return (Date.now() / 1000) % ALERTA_CICLO > ALERTA_CICLO - ALERTA_DURA; }
function amPerfil(s) {
  const h = Math.round(s.f * 10), esc = [[0, 2, 4, 7, 9], [0, 2, 3, 5, 7, 8, 10], [0, 2, 4, 5, 7, 9, 11]][h % 3];
  return { escala: esc, base: [196, 220, 247, 262, 294][h % 5], onda: ['triangle', 'sine', 'triangle'][h % 3], tempo: s.tipo === 'clasica' ? 760 : [300, 360, 430][h % 3], voz: 520 + (h % 5) * 70 };
}

function amAudio() {
  if (!audioInit() || !RAD.ctx) return false; if (AMX.ready) return true;
  const c = RAD.ctx;
  AMX.master = c.createGain(); AMX.master.gain.value = 0; AMX.master.connect(c.destination);
  const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; AMX.nbuf = nb;
  AMX.noise = c.createBufferSource(); AMX.noise.buffer = nb; AMX.noise.loop = true;
  AMX.nf = c.createBiquadFilter(); AMX.nf.type = 'bandpass'; AMX.nf.frequency.value = 2200; AMX.nf.Q.value = 0.4;
  AMX.ng = c.createGain(); AMX.ng.gain.value = 0; AMX.noise.connect(AMX.nf); AMX.nf.connect(AMX.ng); AMX.ng.connect(AMX.master);
  AMX.mus = c.createGain(); AMX.mus.gain.value = 0; AMX.lp = c.createBiquadFilter(); AMX.lp.type = 'lowpass'; AMX.lp.frequency.value = 3000; AMX.mus.connect(AMX.lp); AMX.lp.connect(AMX.master);
  AMX.noise.start(); AMX.ready = true; return true;
}
function amSonido() {
  const a = amState(); if (!AMX.ready) return;
  const c = RAD.ctx, t = c.currentTime, ev = amEval(), vol = a.vol / 100, on = a.on && ventanaAbierta === 'radioam', clar = Math.min(1, ev.e * 1.7), am = a.b === 'AM';
  AMX.master.gain.setTargetAtTime(on ? vol * 0.6 : 0, t, 0.04);
  AMX.mus.gain.setTargetAtTime(on ? clar : 0, t, 0.06);
  AMX.ng.gain.setTargetAtTime(on ? (am ? 0.55 : 0.4) * (1 - clar * (am ? 0.8 : 0.95)) + 0.02 : 0, t, 0.05);
  AMX.lp.frequency.setTargetAtTime(am ? 2800 : 9000, t, 0.05); AMX.nf.frequency.setTargetAtTime(am ? 1800 : 5000, t, 0.05);
}
function amTono(c, t, fq, onda, dur, g, destino) {
  const o = c.createOscillator(), v = c.createGain(); o.type = onda; o.frequency.value = fq;
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + 0.012); v.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(v); v.connect(destino); o.start(t); o.stop(t + dur + 0.03);
}
function amTick() {
  const a = amState(); if (!a.on || ventanaAbierta !== 'radioam' || !AMX.ready) return;
  const c = RAD.ctx, ev = amEval(), alerta = amAlerta();
  if (alerta && ev.s && ev.e > 0.5) {
    const k = a.b + ev.s.f; if (!a.vistas.includes(k)) { a.vistas.push(k); guardar(); }
    if (a.vistas.length >= 3 && !a.noto) {
      a.noto = true;
      say('narr', 'Pasás de una emisora a otra. Cambia la música, cambia la voz del locutor. Pero cuando suena la alerta, suena igual en todas, en el mismo segundo y con las mismas palabras.');
      vineta('f11'); cambiar('animo', -4);
    }
  }
  amPintar();
  if (!ev.s || ev.e < 0.08) return;
  const now = c.currentTime; if (AMX.next < now) AMX.next = now + 0.03;
  const P = amPerfil(ev.s);
  while (AMX.next < now + 0.35) {
    const t = AMX.next;
    if (alerta) { amTono(c, t, Math.floor(t * 3) % 2 ? 853 : 960, 'sine', 0.32, 0.3, AMX.mus); AMX.next = t + 0.33; }
    else if (ev.s.tipo === 'habla') {
      const src = c.createBufferSource(); src.buffer = AMX.nbuf; src.loop = true;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = P.voz * (0.6 + Math.random() * 1.6); bp.Q.value = 4;
      const g = c.createGain(), dur = 0.07 + Math.random() * 0.16;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.55, t + 0.02); g.gain.linearRampToValueAtTime(0, t + dur);
      src.connect(bp); bp.connect(g); g.connect(AMX.mus); src.start(t, Math.random()); src.stop(t + dur + 0.02);
      AMX.words++; let gap = 0.03 + Math.random() * 0.05; if (AMX.words > 3 + Math.floor(Math.random() * 5)) { AMX.words = 0; gap = 0.35 + Math.random() * 0.7; }
      AMX.next = t + dur + gap;
    } else {
      const sc = P.escala; AMX.deg = clamp(AMX.deg + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)], 0, sc.length * 2 - 1);
      const fq = P.base * Math.pow(2, (sc[AMX.deg % sc.length] + 12 * Math.floor(AMX.deg / sc.length)) / 12), dt = P.tempo / 1000;
      amTono(c, t, fq, P.onda, dt * 1.6, 0.24, AMX.mus);
      if (ev.s.tipo === 'clasica') amTono(c, t, fq * 1.5, 'sine', dt * 1.8, 0.1, AMX.mus);
      if (AMX.n++ % 4 === 0) amTono(c, t, P.base / 2, 'triangle', dt * 3, 0.2, AMX.mus);
      AMX.next = t + dt * (Math.random() < 0.2 ? 2 : 1);
    }
  }
}

function amEscala() {
  const a = amState(), B = BANDAS[a.b], tot = B.n * B.step, cont = $('#amScale'); let h = '';
  const pos = (v) => ((v - B.min) / tot * 100).toFixed(2);
  if (a.b === 'FM') { for (let v = 88; v <= 108; v++) h += '<i style="left:' + pos(v) + '%" class="' + (v % 2 ? 'mn' : 'mj') + '"></i>' + (v % 2 === 0 ? '<b style="left:' + pos(v) + '%">' + v + '</b>' : ''); }
  else { for (let v = 550; v <= 1700; v += 50) { const lab = v % 200 === 0 && v >= 600; h += '<i style="left:' + pos(v) + '%" class="' + (lab ? 'mj' : 'mn') + '"></i>' + (lab ? '<b style="left:' + pos(v) + '%">' + v + '</b>' : ''); } }
  cont.innerHTML = h;
}
function amPintar() {
  const a = amState(), ev = amEval(), B = BANDAS[a.b], f = ev.f, alerta = amAlerta();
  $('#amFreq').textContent = a.b === 'FM' ? f.toFixed(1) : String(f); $('#amU').textContent = B.u; $('#amBandL').textContent = a.b;
  $('#aVv').textContent = a.vol + '%';
  $('#aFM').setAttribute('aria-pressed', String(a.b === 'FM')); $('#aAM').setAttribute('aria-pressed', String(a.b === 'AM'));
  $('#aPower').setAttribute('aria-pressed', String(a.on));
  $('#amNeedle').style.left = ((f - B.min) / (B.n * B.step) * 100).toFixed(2) + '%';
  $('#amDial').classList.toggle('off', !a.on);
  let st = 'APAGADA', pr = '', cls = '';
  if (a.on) {
    if (ev.s && ev.e > 0.35) { st = ev.s.n; if (alerta) { pr = 'ALERTA MUNICIPAL · Permanezca en su domicilio.'; cls = 'alerta'; } else pr = ev.s.d; }
    else if (ev.s && ev.e > 0.12) { st = 'señal débil'; pr = 'Se escucha entre ruidos…'; }
    else { st = 'sin señal'; pr = 'Solo ruido.'; }
  }
  $('#amSt').textContent = st; const p = $('#amProg'); p.textContent = pr; p.className = cls;
  const m = $('#amMeter'); if (!m.children.length) for (let i = 0; i < 12; i++) m.appendChild(document.createElement('b'));
  const lvl = a.on ? Math.round(Math.min(1, ev.e * 1.2) * 12) : 0; [...m.children].forEach((b, i) => b.classList.toggle('on', i < lvl));
}
function amBanda(b) {
  const a = amState(); a.b = b; AMX.opt.max = BANDAS[b].n; AMX.K.set(a.i[b], true);
  $('#aK').setAttribute('aria-valuemax', BANDAS[b].n); amEscala(); amPintar(); amSonido(); guardar();
}
function amBuscar(dir) {
  const a = amState(), B = BANDAS[a.b], f = amFreq(a.b, a.i[a.b]);
  const l = ESTACIONES.filter((s) => s.b === a.b).sort((x, y) => x.f - y.f); if (!l.length) return;
  let s = dir > 0 ? l.find((x) => x.f > f + B.step * 0.5) || l[0] : [...l].reverse().find((x) => x.f < f - B.step * 0.5) || l[l.length - 1];
  AMX.K.set(Math.round((s.f - B.min) / B.step));
}
function amAbrir() {
  const a = amState();
  if (!AMX.K) {
    AMX.opt = { min: 0, max: BANDAS[a.b].n, step: 1, value: a.i[a.b], fmt: (v) => { const B = BANDAS[amState().b]; return (B.min + v * B.step).toFixed(B.dec) + ' ' + B.u; }, onChange: (v) => { const s = amState(); s.i[s.b] = v; amPintar(); amSonido(); guardar(); } };
    AMX.K = perilla($('#aK'), AMX.opt);
    AMX.V = perilla($('#aV'), { min: 0, max: 100, step: 5, value: a.vol, fmt: (v) => v + '%', onChange: (v) => { amState().vol = v; amPintar(); amSonido(); guardar(); } });
  } else { AMX.opt.max = BANDAS[a.b].n; AMX.K.set(a.i[a.b], true); AMX.V.set(a.vol, true); }
  amEscala(); amPintar();
  if (!a.abierta) { a.abierta = true; RESPUESTAS.radioCocina.forEach((m) => say(m.k, m.t)); }
  if (a.on) { amAudio(); amSonido(); clearInterval(AMX.timer); AMX.timer = setInterval(amTick, 140); }
}
function amCerrar() { clearInterval(AMX.timer); AMX.timer = null; if (AMX.ready) AMX.master.gain.value = 0; }
(function wireAM() {
  $('#aPower').addEventListener('click', () => {
    const a = amState(); a.on = !a.on; clearInterval(AMX.timer); AMX.timer = null;
    if (a.on && amAudio()) { AMX.timer = setInterval(amTick, 140); }
    amPintar(); amSonido(); guardar();
  });
  $('#aFM').addEventListener('click', () => amBanda('FM')); $('#aAM').addEventListener('click', () => amBanda('AM'));
  $('#aSeek').addEventListener('click', () => { if (amState().on) amBuscar(1); else $('#amSt').textContent = 'ENCENDÉ LA RADIO'; });
  $('#aSeekB').addEventListener('click', () => { if (amState().on) amBuscar(-1); else $('#amSt').textContent = 'ENCENDÉ LA RADIO'; });
})();
