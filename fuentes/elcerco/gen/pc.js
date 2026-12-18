/* ===================== PC: consola tipo IBM con gfortran ===================== */
const PC_SEED = {
  'LEEME.TXT': 'DISCO SARA-01\n\nEsta computadora no esta conectada a ninguna red.\nSolo corre programas que se escriben, se compilan y se ejecutan aca.\n\nPASOS:\n  1. EDIT programa.f90        escribir o corregir el programa\n  2. GFORTRAN programa.f90 -o programa      compilar\n  3. programa                 ejecutar\n\nEscribi AYUDA para ver todos los comandos.\n',
  'CALCULO.F90': 'program calculo_simple\n    implicit none\n    real :: numero, doble\n    print *, "Ingresa un numero:"\n    read *, numero\n    doble = numero * 2.0\n    print *, "El doble es:", doble\nend program calculo_simple\n',
  'CAUDAL.F90': '! CAUDAL.F90 - caudal de agua en una caneria\n! Q = A * v     con     A = pi * (d/2)**2\n! Este programa no compila: encontra el error y corregilo.\nprogram caudal\n    implicit none\n    real :: diametro, velocidad, area, q\n    real, parameter :: pi = 3.14159265\n    print *, "Diametro de la caneria (m):"\n    read *, diametro\n    print *, "Velocidad del agua (m/s):"\n    read *, velocidad\n    area = pi * (d / 2.0)**2\n    q = area * velocidad\n    print *, "Caudal (m3/s):", q\n    print *, "Caudal (litros/s):", q * 1000.0\nend program caudal\n'
};
const PC_AYUDA = 'COMANDOS\n\n  DIR                       lista los archivos\n  TYPE archivo              muestra un archivo\n  EDIT archivo.f90          escribe o corrige un programa\n  GFORTRAN a.f90 -o a       compila (si hay errores no se crea el ejecutable)\n  a   (o ./a)               ejecuta el programa compilado\n  COPY origen destino       copia un archivo\n  DEL archivo               borra un archivo\n  CLS                       limpia la pantalla\n  CTRL+C                    interrumpe un programa\n\nEN EL EDITOR:  Ctrl+S guarda  ·  Esc sale\n\nFORTRAN QUE ENTIENDE\n  program ... end program, implicit none\n  integer, real, logical, character, parameter, arreglos\n  print *, / write(*,*) / read *,\n  do ... end do, do while, if / else if / else\n  subroutine y function (despues de contains)\n  sqrt abs sin cos exp log mod min max int nint real ...\n';
const PC = { line: '', hist: [], hi: 0, run: false, readRes: null, abort: false, readMode: false, mode: 'cmd', edit: null, buf: '', prompt: 'C:\\SARA> ', inicio: false };

function pcDisco() { if (!S.pc.disco) { S.pc.disco = JSON.parse(JSON.stringify(PC_SEED)); S.pc.exe = {}; } if (!S.pc.exe) S.pc.exe = {}; return S.pc.disco; }
function pcFile(n) { const u = String(n || '').toUpperCase(); return Object.keys(pcDisco()).find((k) => k === u) || null; }
function pcPrint(t) { PC.buf += t; if (PC.buf.length > 24000) PC.buf = PC.buf.slice(-18000); }
function pcRender() {
  const o = $('#pcOut'); if (!o) return;
  const cur = PC.run ? (PC.readMode ? PC.line + '\u2588' : '') : (PC.mode === 'cmd' ? PC.prompt + PC.line + '\u2588' : '');
  o.textContent = PC.buf + cur; o.scrollTop = o.scrollHeight;
}
function pcModo() {
  const e = PC.mode === 'edit'; $('#pcOut').hidden = e; $('#pcCode').hidden = !e; $('#pcSave').hidden = !e; $('#pcExit').hidden = !e; $('#pcBreak').hidden = e;
  $('#pcModo').textContent = e ? 'EDIT ' + PC.edit : 'C:\\SARA>';
}
function pcEnfocar() { if (PC.mode === 'edit') $('#pcCode').focus(); else $('#pcIn').focus({ preventScroll: true }); }

function pcType(t) {
  if (PC.mode === 'edit') { const ta = $('#pcCode'), a = ta.selectionStart, b = ta.selectionEnd; ta.value = ta.value.slice(0, a) + t + ta.value.slice(b); ta.selectionStart = ta.selectionEnd = a + t.length; pcEnfocar(); return; }
  if (PC.run && !PC.readRes) return;
  PC.line = (PC.line + t).slice(0, 200); pcRender();
}
function pcBack() {
  if (PC.mode === 'edit') { const ta = $('#pcCode'), a = ta.selectionStart, b = ta.selectionEnd; if (a !== b) { ta.value = ta.value.slice(0, a) + ta.value.slice(b); ta.selectionStart = ta.selectionEnd = a; } else if (a > 0) { ta.value = ta.value.slice(0, a - 1) + ta.value.slice(a); ta.selectionStart = ta.selectionEnd = a - 1; } pcEnfocar(); return; }
  PC.line = PC.line.slice(0, -1); pcRender();
}
function pcEnter() {
  if (PC.mode === 'edit') { pcType('\n'); return; }
  if (PC.run) { if (PC.readRes) { const l = PC.line; PC.line = ''; pcPrint(l + '\n'); const r = PC.readRes; PC.readRes = null; PC.readMode = false; pcRender(); r(l); } return; }
  const l = PC.line; PC.line = ''; pcPrint(PC.prompt + l + '\n');
  if (l.trim()) { PC.hist.push(l); PC.hi = PC.hist.length; }
  pcRender(); pcCmd(l);
}
function pcBreak() {
  if (!PC.run) { PC.line = ''; pcPrint(PC.prompt + '^C\n'); pcRender(); return; }
  PC.abort = true; pcPrint('^C\n'); if (PC.readRes) { const r = PC.readRes; PC.readRes = null; PC.readMode = false; r(null); } pcRender();
}

function pcEditar(nombre) {
  const d = pcDisco(); let f = pcFile(nombre);
  if (!f) { if (!/^[A-Za-z0-9_]{1,8}\.[A-Za-z0-9]{1,3}$/.test(nombre)) { pcPrint('Nombre de archivo no valido: ' + nombre + '\n(usa hasta 8 letras, un punto y 1-3 de extension, ej: PROG.F90)\n'); return; } f = nombre.toUpperCase(); d[f] = ''; }
  PC.mode = 'edit'; PC.edit = f; $('#pcCode').value = d[f]; pcModo(); $('#pcCode').focus();
}
function pcEditGuardar(salir) {
  if (PC.mode !== 'edit') return; const d = pcDisco(); d[PC.edit] = $('#pcCode').value; guardar();
  if (salir) pcEditSalir(true); else { $('#pcModo').textContent = 'EDIT ' + PC.edit + ' · GUARDADO'; setTimeout(() => { if (PC.mode === 'edit') $('#pcModo').textContent = 'EDIT ' + PC.edit; }, 1200); }
}
function pcEditSalir(guardado) {
  if (PC.mode !== 'edit') return; const n = PC.edit, d = pcDisco(), cambio = $('#pcCode').value !== d[n];
  PC.mode = 'cmd'; PC.edit = null; pcModo();
  if (!d[n] && d[n] !== undefined && !guardado) { delete d[n]; guardar(); }
  pcPrint(cambio && !guardado ? 'EDIT: ' + n + ' - cambios sin guardar descartados.\n' : 'EDIT: ' + n + ' (' + (d[n] || '').length + ' bytes)\n'); pcRender(); pcEnfocar();
}

async function pcCmd(txt) {
  const t = txt.trim(); if (!t) return;
  const a = t.split(/\s+/), c = a[0].toLowerCase(), d = pcDisco();
  const exeKey = (n) => { const k = String(n).replace(/^\.[\\/]/, '').replace(/\.(exe|out)$/i, '').toUpperCase(); return S.pc.exe[k] ? k : null; };
  if (c === 'dir' || c === 'ls') {
    const ks = Object.keys(d).sort(), es = Object.keys(S.pc.exe).sort(); let o = ' Disco SARA-01\n\n';
    ks.forEach((k) => { o += '  ' + k.padEnd(14) + String(d[k].length).padStart(7) + ' bytes\n'; });
    es.forEach((k) => { o += '  ' + k.padEnd(14) + '  <EJECUTABLE>\n'; });
    o += '\n  ' + (ks.length + es.length) + ' archivo(s)\n'; pcPrint(o);
  } else if (c === 'type' || c === 'cat') {
    if (!a[1]) pcPrint('Uso: TYPE archivo\n'); else { const f = pcFile(a[1]); pcPrint(f ? d[f] + (d[f].endsWith('\n') || !d[f] ? '' : '\n') : 'Archivo no encontrado: ' + a[1] + '\n'); }
  } else if (c === 'edit' || c === 'edlin') {
    if (!a[1]) pcPrint('Uso: EDIT archivo.f90\n'); else pcEditar(a[1]);
  } else if (c === 'del' || c === 'rm' || c === 'erase') {
    if (!a[1]) pcPrint('Uso: DEL archivo\n'); else { const f = pcFile(a[1]), e = exeKey(a[1]); if (f) { delete d[f]; guardar(); pcPrint(f + ' borrado.\n'); } else if (e) { delete S.pc.exe[e]; guardar(); pcPrint(e + ' (ejecutable) borrado.\n'); } else pcPrint('Archivo no encontrado: ' + a[1] + '\n'); }
  } else if (c === 'copy' || c === 'cp') {
    const f = pcFile(a[1]); if (!f || !a[2]) pcPrint(!a[2] ? 'Uso: COPY origen destino\n' : 'Archivo no encontrado: ' + a[1] + '\n'); else if (!/^[A-Za-z0-9_]{1,8}\.[A-Za-z0-9]{1,3}$/.test(a[2])) pcPrint('Nombre de destino no valido.\n'); else { d[a[2].toUpperCase()] = d[f]; guardar(); pcPrint('1 archivo copiado.\n'); }
  } else if (c === 'cls' || c === 'clear') { PC.buf = ''; }
  else if (c === 'ayuda' || c === 'help' || c === '?') pcPrint(PC_AYUDA);
  else if (c === 'ver') pcPrint('COMPATIBLE PC - SARA-DOS 2.11\ngfortran (subconjunto) 4.8-sara\n');
  else if (c === 'gfortran') {
    let src = null, out = null, bad = null;
    for (let i = 1; i < a.length; i++) { if (a[i] === '-o') { out = a[++i]; if (!out) bad = 'gfortran: error: missing filename after \'-o\''; } else if (a[i][0] === '-') { /* opcion ignorada */ } else src = a[i]; }
    if (bad) pcPrint(bad + '\n'); else if (!src) pcPrint('gfortran: fatal error: no input files\ncompilation terminated.\n');
    else {
      const f = pcFile(src);
      if (!f) pcPrint('gfortran: error: ' + src + ': No such file or directory\ngfortran: fatal error: no input files\ncompilation terminated.\n');
      else if (!/\.f(90|95|03)?$/i.test(f)) pcPrint('gfortran: error: ' + src + ': el archivo no es codigo Fortran (.f90)\n');
      else {
        const res = fCompile(d[f]);
        if (res.errors.length) { pcPrint(fFormatErrors(src.toLowerCase(), res) + 'No se creo el ejecutable. Corregi con EDIT ' + f + ' y volve a compilar.\n'); }
        else { const nm = String(out || 'a').replace(/^\.[\\/]/, '').replace(/\.(exe|out)$/i, '').toUpperCase(); if (!/^[A-Z0-9_]{1,8}$/.test(nm)) pcPrint('gfortran: error: nombre de salida no valido: ' + out + '\n'); else { S.pc.exe[nm] = { src: d[f], de: f }; guardar(); pcPrint('Compilacion correcta: ' + nm + '\n'); } }
      }
    }
  } else if (exeKey(a[0])) {
    const k = exeKey(a[0]), res = fCompile(S.pc.exe[k].src);
    if (res.errors.length) pcPrint('El ejecutable esta danado.\n');
    else {
      PC.run = true; PC.abort = false; PC.line = ''; pcRender();
      const r = await frun(res.prog, { out: (s) => { pcPrint(s); pcRender(); }, aborted: () => PC.abort, read: () => new Promise((ok) => { if (PC.abort) { ok(null); return; } PC.readRes = ok; PC.readMode = true; PC.line = ''; pcRender(); }) });
      PC.run = false; PC.readRes = null; PC.readMode = false; PC.line = '';
      if (r.error) { pcPrint('\n' + (r.error.fpe ? r.error.msg + '\n\nBacktrace for this error:\n#0  0x7f3a2c01 in ???\n#1  0x00401136 in ???\n' : r.error.msg + '\n')); if (r.error.fpe) pcPrint('Error de punto flotante (SIGFPE): una operacion matematica imposible, como dividir por cero.\n'); }
      else if (r.aborted) pcPrint('\nPrograma interrumpido.\n');
      S.pc.corridas = (S.pc.corridas || 0) + 1; guardar();
    }
  } else if (pcFile(a[0])) {
    pcPrint(a[0].toUpperCase() + ' es un archivo de texto, no un programa.\nPrimero compilalo: GFORTRAN ' + a[0] + ' -o ' + a[0].replace(/\.\w+$/, '') + '\n');
  } else pcPrint('Comando o programa no reconocido: ' + a[0] + '\n(escribi AYUDA para ver los comandos)\n');
  pcRender();
}

function pcAbrir() {
  pcDisco();
  if (!PC.inicio) { PC.inicio = true; PC.buf = 'COMPATIBLE PC  BIOS v1.0\nMemoria: 640K OK\nUnidad A: disco SARA-01\nSARA-DOS 2.11\n\nEscribi AYUDA o DIR.  Para empezar: TYPE LEEME.TXT\n\n'; }
  PC.mode = $('#pcCode').hidden ? 'cmd' : 'edit'; pcModo(); pcRender(); setTimeout(pcEnfocar, 50);
}
(function wirePC() {
  const inp = $('#pcIn');
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); pcEnter(); }
    else if (e.key === 'Backspace') { e.preventDefault(); pcBack(); }
    else if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'C')) { e.preventDefault(); pcBreak(); }
    else if (e.key === 'ArrowUp' && !PC.run) { e.preventDefault(); if (PC.hi > 0) { PC.hi--; PC.line = PC.hist[PC.hi] || ''; pcRender(); } }
    else if (e.key === 'ArrowDown' && !PC.run) { e.preventDefault(); if (PC.hi < PC.hist.length) { PC.hi++; PC.line = PC.hist[PC.hi] || ''; pcRender(); } }
  });
  inp.addEventListener('input', () => { const v = inp.value; inp.value = ''; if (v) pcType(v); });
  $('#pcCrt').addEventListener('click', () => { if (!getSelection().toString()) pcEnfocar(); });
  const ta = $('#pcCode');
  ta.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) { e.preventDefault(); pcEditGuardar(false); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); pcEditSalir(false); }
    else if (e.key === 'Tab') { e.preventDefault(); pcType('    '); }
  });
  $('#pcSave').addEventListener('click', () => pcEditGuardar(true));
  $('#pcExit').addEventListener('click', () => pcEditSalir(false));
  $('#pcBreak').addEventListener('click', pcBreak);
  $('#pcAyuda').addEventListener('click', () => { if (PC.mode === 'cmd' && !PC.run) { PC.line = ''; pcPrint(PC.prompt + 'AYUDA\n'); pcCmd('ayuda'); } });
  const filas = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL=', 'ZXCVBNM,.*', '+-/()\'"_<>:!'], kb = $('#kb');
  filas.forEach((f) => { const r = document.createElement('div'); r.className = 'kb-row'; f.split('').forEach((c) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'k'; b.textContent = c; b.setAttribute('aria-label', 'Tecla ' + c); b.addEventListener('click', () => pcType(c)); r.appendChild(b); }); kb.appendChild(r); });
  const r = document.createElement('div'); r.className = 'kb-row';
  [['BORRAR', 'w', pcBack], ['ESPACIO', 'sp', () => pcType(' ')], ['ENTER', 'w', pcEnter]].forEach(([n, c, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'k ' + c; b.textContent = n; b.addEventListener('click', fn); r.appendChild(b); });
  kb.appendChild(r);
})();
