/* ===================== MOTOR FORTRAN (subconjunto de Fortran 90) =====================
   fcompile(src)  -> { errors:[FErr], prog }     (análisis + chequeos, como gfortran -c)
   frun(prog, io) -> Promise<{stop, error}>      io = { out(str), read():Promise<string>, aborted():bool }
   Tipos internos: i entero, r real(4), d real(8), l lógico, s carácter                       */
function FErr(line, col, msg, hint) { this.line = line; this.col = col; this.msg = msg; this.hint = hint || ''; }
function RunErr(msg, fpe) { this.msg = msg; this.fpe = !!fpe; }

/* ---------- utilidades de texto ---------- */
function fStripComment(s) {
  let q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === q) q = null; } else if (c === "'" || c === '"') q = c; else if (c === '!') return s.slice(0, i);
  }
  return s;
}
function fSplitSemi(s) {
  const out = []; let q = null, cur = '', off = 0, start = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === q) q = null; cur += c; } else if (c === "'" || c === '"') { q = c; cur += c; } else if (c === ';') { out.push({ t: cur, off: start }); cur = ''; start = i + 1; } else cur += c;
  }
  out.push({ t: cur, off: start }); return out;
}
function fSplitTop(s) { /* separa por comas de nivel 0 */
  const out = []; let q = null, d = 0, cur = '', start = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === q) q = null; cur += c; continue; }
    if (c === "'" || c === '"') { q = c; cur += c; continue; }
    if (c === '(') d++; if (c === ')') d--;
    if (c === ',' && d === 0) { out.push({ t: cur, off: start }); cur = ''; start = i + 1; } else cur += c;
  }
  out.push({ t: cur, off: start }); return out;
}
function fMatchParen(s, i) { /* s[i]==='(' → índice del ')' de cierre o -1 */
  let d = 0, q = null;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (q) { if (c === q) q = null; continue; }
    if (c === "'" || c === '"') { q = c; continue; }
    if (c === '(') d++; else if (c === ')') { d--; if (d === 0) return j; }
  }
  return -1;
}
function fStatements(src) {
  const lines = src.replace(/\r/g, '').split('\n'), out = [];
  for (let i = 0; i < lines.length; i++) {
    let text = fStripComment(lines[i]); const startLine = i + 1; const sc = Math.max(0, text.search(/\S/));
    while (/&\s*$/.test(text) && i + 1 < lines.length) text = text.replace(/&\s*$/, '') + ' ' + fStripComment(lines[++i]).replace(/^\s*&?/, '');
    if (!text.trim()) continue;
    fSplitSemi(text).forEach((p) => { const t = p.t.trim(); if (t) out.push({ t, line: startLine, col: p.off === 0 ? sc : p.off + (p.t.length - p.t.trimStart().length) }); });
  }
  return out;
}

/* ---------- léxico ---------- */
const F_RELWORDS = /^(eq|ne|lt|le|gt|ge|and|or|not|eqv|neqv)\./i;
function fTokens(s, line, col0) {
  const tk = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ' || c === '\t') { i++; continue; }
    if (c === "'" || c === '"') {
      let j = i + 1, str = '';
      for (;;) {
        if (j >= s.length) throw new FErr(line, col0 + i + 1, 'Unterminated character constant beginning at (1)', 'Falta cerrar las comillas.');
        if (s[j] === c) { if (s[j + 1] === c) { str += c; j += 2; continue; } break; }
        str += s[j++];
      }
      tk.push({ t: 's', v: str, p: i }); i = j + 1; continue;
    }
    if (c === '.') {
      const m = s.slice(i + 1).match(/^(eq|ne|lt|le|gt|ge|and|or|not|eqv|neqv|true|false)\./i);
      if (m) { const w = m[1].toLowerCase(); if (w === 'true' || w === 'false') tk.push({ t: 'l', v: w === 'true', p: i }); else tk.push({ t: 'op', v: '.' + w + '.', p: i }); i += m[0].length + 1; continue; }
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(s[i + 1] || ''))) {
      const m = s.slice(i).match(/^(\d+\.(?!(?:eq|ne|lt|le|gt|ge|and|or|not|eqv|neqv)\.)\d*|\.\d+|\d+)(?:([eEdD])([+-]?\d+))?(?:_(\w+))?/i);
      const mant = m[1], isReal = /\./.test(mant) || m[2] || m[4];
      let ty = 'i', v = parseFloat(mant + (m[2] ? 'e' + m[3] : ''));
      if (isReal) ty = (m[2] && /d/i.test(m[2])) || m[4] === '8' ? 'd' : 'r';
      if (ty === 'r') v = Math.fround(v);
      tk.push({ t: 'n', v, ty, p: i }); i += m[0].length; continue;
    }
    if (/[A-Za-z_]/.test(c)) { const m = s.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/); tk.push({ t: 'id', v: m[0].toLowerCase(), p: i }); i += m[0].length; continue; }
    const two = s.slice(i, i + 2);
    if (['**', '//', '==', '/=', '<=', '>=', '::'].includes(two)) { tk.push({ t: 'op', v: two, p: i }); i += 2; continue; }
    if ('+-*/(),=<>:%'.includes(c)) { tk.push({ t: 'op', v: c, p: i }); i++; continue; }
    throw new FErr(line, col0 + i + 1, "Invalid character '" + c + "' at (1)", 'Ese símbolo no existe en Fortran.');
  }
  return tk;
}

/* ---------- expresiones ---------- */
const F_BIN = { '.eqv.': [1], '.neqv.': [1], '.or.': [2], '.and.': [3], '==': [5], '/=': [5], '<': [5], '>': [5], '<=': [5], '>=': [5], '.eq.': [5], '.ne.': [5], '.lt.': [5], '.le.': [5], '.gt.': [5], '.ge.': [5], '//': [6], '+': [7], '-': [7], '*': [8], '/': [8], '**': [10, 1] };
const F_RELMAP = { '.eq.': '==', '.ne.': '/=', '.lt.': '<', '.le.': '<=', '.gt.': '>', '.ge.': '>=' };
function fParseExpr(str, line, col0) {
  const tk = fTokens(str, line, col0); let p = 0;
  const fail = (msg, hint, pos) => { throw new FErr(line, col0 + (pos == null ? (tk[p] ? tk[p].p : str.length) : pos) + 1, msg, hint); };
  const isOp = (v) => tk[p] && tk[p].t === 'op' && tk[p].v === v;
  function prim() {
    const t = tk[p++];
    if (!t) { p--; fail('Syntax error in expression at (1)', 'La expresión está incompleta: falta un operando.'); }
    if (t.t === 'n') return { k: 'n', v: t.v, ty: t.ty };
    if (t.t === 's') return { k: 's', v: t.v };
    if (t.t === 'l') return { k: 'l', v: t.v };
    if (t.t === 'op' && t.v === '(') { const e = expr(0); if (!isOp(')')) fail('Expected a right parenthesis in expression at (1)', 'Falta cerrar un paréntesis.'); p++; return e; }
    if (t.t === 'id') {
      if (isOp('(')) {
        p++; const args = [];
        if (!isOp(')')) for (;;) {
          if (tk[p] && tk[p].t === 'id' && tk[p + 1] && tk[p + 1].t === 'op' && tk[p + 1].v === '=') { p += 2; args.push({ kw: true, e: expr(0) }); } else args.push(expr(0));
          if (isOp(',')) { p++; continue; } break;
        }
        if (!isOp(')')) fail('Expected a right parenthesis in expression at (1)', 'Falta cerrar un paréntesis.');
        p++; return { k: 'ref', name: t.v, args, p: t.p };
      }
      return { k: 'ref', name: t.v, args: null, p: t.p };
    }
    p--; fail('Syntax error in expression at (1)', 'No entiendo este símbolo en la expresión.');
  }
  function unary() {
    if (isOp('-') || isOp('+')) { const o = tk[p++].v; const a = expr(8); return o === '-' ? { k: 'un', op: '-', a } : a; }
    if (tk[p] && tk[p].t === 'op' && tk[p].v === '.not.') { p++; return { k: 'un', op: '.not.', a: expr(5) }; }
    return prim();
  }
  function expr(minP) {
    let left = unary();
    for (;;) {
      const t = tk[p]; if (!t || t.t !== 'op') break;
      const info = F_BIN[t.v]; if (!info || info[0] < minP) break;
      p++; const right = expr(info[1] ? info[0] : info[0] + 1);
      left = { k: 'bin', op: F_RELMAP[t.v] || t.v, a: left, b: right, p: t.p };
    }
    return left;
  }
  const e = expr(0);
  if (p < tk.length) fail('Syntax error in expression at (1)', 'Sobra algo al final de la expresión o falta un operador.');
  return e;
}

/* ---------- parser de sentencias ---------- */
const F_TYPES = { integer: 'i', real: 'r', logical: 'l', character: 's', 'double precision': 'd' };
const F_INTR = ['sqrt', 'abs', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'exp', 'log', 'log10', 'sinh', 'cosh', 'tanh', 'mod', 'modulo', 'min', 'max', 'int', 'nint', 'floor', 'ceiling', 'real', 'dble', 'float', 'sign', 'len', 'len_trim', 'trim', 'adjustl', 'index', 'size', 'sum', 'product', 'maxval', 'minval', 'epsilon', 'huge', 'tiny'];

function fParseUnit(stmts, errs) {
  let idx = 0; const units = []; let main = null;
  const E = (st, msg, hint, word) => { errs.push(new FErr(st.line, word ? fColOf(st, word) : st.col + 1, msg, hint)); };
  function fColOf(st, w) { const m = new RegExp('\\b' + w + '\\b', 'i').exec(st.t); return st.col + (m ? m.index : 0) + 1; }
  const px = (str, st, off) => fParseExpr(str, st.line, st.col + (off || 0));
  const UEND = /^end(\s+(program|subroutine|function))?(\s+\w+)?$/i;
  const isUEnd = (t) => UEND.test(t) && !/^end\s*(if|do|select)\b/i.test(t);

  function parseSimple(st, t, off) { /* sentencia ejecutable de una línea */
    let m;
    if ((m = t.match(/^print\s*(\*|'[^']*'|"[^"]*")\s*(?:,(.*))?$/i))) {
      const fmt = m[1] === '*' ? null : m[1].slice(1, -1);
      return { k: 'print', fmt, items: fItems(m[2] || '', st, off + t.indexOf(',') + 1), adv: true, line: st.line };
    }
    if (/^print\b/i.test(t)) { E(st, 'Syntax error in PRINT statement at (1)', 'Se escribe así: print *, algo'); return null; }
    if ((m = t.match(/^write\s*\(/i))) {
      const e = fMatchParen(t, t.indexOf('(')); if (e < 0) { E(st, 'Syntax error in WRITE statement at (1)', 'Falta cerrar el paréntesis de write(...).'); return null; }
      const ctl = fSplitTop(t.slice(t.indexOf('(') + 1, e)).map((x) => x.t.trim()); let fmt = null, adv = true;
      if (ctl[1] && ctl[1] !== '*' && !/^fmt\s*=\s*\*$/i.test(ctl[1])) { const f = ctl[1].replace(/^fmt\s*=\s*/i, ''); if (/^['"]/.test(f)) fmt = f.slice(1, -1); else { E(st, 'Syntax error in WRITE statement at (1)', 'Este formato no está soportado: usá * o un texto entre comillas.'); return null; } }
      ctl.slice(2).forEach((c) => { const mm = c.match(/^advance\s*=\s*['"](\w+)['"]$/i); if (mm && mm[1].toLowerCase() === 'no') adv = false; });
      return { k: 'print', fmt, items: fItems(t.slice(e + 1), st, off + e + 1), adv, line: st.line };
    }
    if (/^read\s*(\*\s*,|\()/i.test(t)) {
      let rest;
      if (/^read\s*\(/i.test(t)) { const e = fMatchParen(t, t.indexOf('(')); if (e < 0) { E(st, 'Syntax error in READ statement at (1)', 'Falta cerrar el paréntesis de read(...).'); return null; } rest = t.slice(e + 1); } else rest = t.replace(/^read\s*\*\s*,/i, '');
      const tg = fSplitTop(rest.replace(/^\s*,/, '')).map((x) => x.t.trim()).filter(Boolean);
      if (!tg.length) { E(st, 'Syntax error in READ statement at (1)', 'Indicá qué variable leer: read *, x'); return null; }
      return { k: 'read', targets: tg.map((x) => px(x, st, off + t.indexOf(x))), line: st.line };
    }
    if (/^call\s+/i.test(t)) {
      m = t.match(/^call\s+([a-z_]\w*)\s*(?:\((.*)\))?\s*$/i);
      if (!m) { E(st, 'Syntax error in CALL statement at (1)', 'Se escribe así: call nombre(argumentos)'); return null; }
      return { k: 'call', name: m[1].toLowerCase(), args: m[2] ? fSplitTop(m[2]).map((x) => px(x.t, st, off + t.indexOf('(') + 1 + x.off)) : [], line: st.line, col: st.col };
    }
    if (/^exit\b/i.test(t)) return { k: 'exit', line: st.line };
    if (/^cycle\b/i.test(t)) return { k: 'cycle', line: st.line };
    if (/^return\b/i.test(t)) return { k: 'return', line: st.line };
    if ((m = t.match(/^stop\b\s*(.*)$/i))) return { k: 'stop', e: m[1] ? px(m[1], st, off + 4) : null, line: st.line };
    if ((m = t.match(/^([a-z_]\w*(?:\s*\(.*\))?)\s*=(?!=)\s*(.*)$/i)) && !/^(if|do|while)\b/i.test(t)) {
      if (!m[2].trim()) { E(st, 'Syntax error in assignment at (1)', 'Falta lo que va a la derecha del =.'); return null; }
      return { k: 'assign', lhs: px(m[1], st, off), e: px(m[2], st, off + t.indexOf('=') + 1), line: st.line, col: st.col, word: m[1].match(/^[a-z_]\w*/i)[0] };
    }
    E(st, 'Unclassifiable statement at (1)', 'No reconozco esta línea. Revisá cómo está escrita (¿falta un = o una palabra clave?).'); return null;
  }
  function fItems(s, st, off) {
    const items = []; if (!s.trim()) return items;
    fSplitTop(s).forEach((p) => {
      const t = p.t.trim(); if (!t) return;
      if (t[0] === '(' && fMatchParen(t, 0) === t.length - 1) { /* ¿do implícito? */
        const inner = fSplitTop(t.slice(1, -1)); const k = inner.findIndex((x, i) => i > 0 && /^\s*[a-z_]\w*\s*=/i.test(x.t));
        if (k > 0) {
          const mm = inner[k].t.match(/^\s*([a-z_]\w*)\s*=\s*(.*)$/i); const b = [mm[2]].concat(inner.slice(k + 1).map((x) => x.t));
          if (b.length >= 2) return items.push({ k: 'ido', v: mm[1].toLowerCase(), a: px(b[0], st, off), b: px(b[1], st, off), s: b[2] ? px(b[2], st, off) : null, items: inner.slice(0, k).map((x) => px(x.t, st, off)) });
        }
      }
      items.push(px(t, st, off + p.off));
    });
    return items;
  }
  function parseBlock(stop) {
    const body = [];
    while (idx < stmts.length) {
      const st = stmts[idx], t = st.t, low = t.toLowerCase();
      if (stop(low, t)) return body;
      let m;
      /* IF */
      if (/^if\s*\(/i.test(t)) {
        const a = t.indexOf('('), e = fMatchParen(t, a);
        if (e < 0) { E(st, 'Syntax error in IF statement at (1)', 'Falta cerrar el paréntesis de la condición.'); idx++; continue; }
        const cond = px(t.slice(a + 1, e), st, a + 1), rest = t.slice(e + 1).trim();
        if (/^then$/i.test(rest)) {
          idx++; const node = { k: 'if', branches: [], other: null, line: st.line }; let cur = { c: cond, body: null };
          for (;;) {
            cur.body = parseBlock((l) => /^(else\s*if\b|else$|else\b|end\s*if$|endif$)/.test(l)); node.branches.push(cur);
            if (idx >= stmts.length) { E(st, 'Unexpected end of file: expecting END IF', 'Falta cerrar el IF con END IF.'); break; }
            const s2 = stmts[idx], l2 = s2.t.toLowerCase();
            if (/^else\s*if\s*\(/.test(l2)) { const a2 = s2.t.indexOf('('), e2 = fMatchParen(s2.t, a2); cur = { c: px(s2.t.slice(a2 + 1, e2), s2, a2 + 1), body: null }; idx++; continue; }
            if (/^else$/.test(l2)) { idx++; node.other = parseBlock((l) => /^(end\s*if$|endif$)/.test(l)); if (idx >= stmts.length) { E(st, 'Unexpected end of file: expecting END IF', 'Falta cerrar el IF con END IF.'); } else idx++; break; }
            idx++; break;
          }
          body.push(node); continue;
        }
        const inner = parseSimple(st, rest, e + 1); if (inner) body.push({ k: 'if', branches: [{ c: cond, body: [inner] }], other: null, line: st.line }); idx++; continue;
      }
      if (/^(integer|real|logical|character|double\s+precision)\b/i.test(t) && !/\bfunction\b/i.test(t) && !/^real\s*\(?[^=]*\)?\s*=/i.test(t)) { E(st, 'Unexpected data declaration statement at (1)', 'Las declaraciones (integer, real, ...) van al principio, antes de las instrucciones.'); idx++; continue; }
      if (/^else\b|^end\s*if\b|^endif\b/i.test(t)) { E(st, 'Unexpected ' + t.split(/\s/)[0].toUpperCase() + ' statement at (1)', 'Este ' + t.split(/\s/)[0].toUpperCase() + ' no tiene un IF abierto.'); idx++; continue; }
      /* DO */
      if ((m = t.match(/^do\s+while\s*\((.*)\)\s*$/i))) {
        idx++; const c = px(m[1], st, t.indexOf('(') + 1); const b = parseBlock((l) => /^(end\s*do|enddo)$/.test(l));
        if (idx >= stmts.length) E(st, 'Unexpected end of file: expecting END DO', 'Falta cerrar el DO con END DO.'); else idx++;
        body.push({ k: 'dowhile', c, body: b, line: st.line }); continue;
      }
      if ((m = t.match(/^do\s+([a-z_]\w*)\s*=\s*(.*)$/i))) {
        const parts = fSplitTop(m[2]); if (parts.length < 2 || parts.length > 3) { E(st, 'Syntax error in DO statement at (1)', 'El DO se escribe: do i = inicio, fin [, paso]'); idx++; continue; }
        const o = t.indexOf('=') + 1;
        idx++; const b = parseBlock((l) => /^(end\s*do|enddo)$/.test(l));
        if (idx >= stmts.length) E(st, 'Unexpected end of file: expecting END DO', 'Falta cerrar el DO con END DO.'); else idx++;
        body.push({ k: 'do', v: m[1].toLowerCase(), a: px(parts[0].t, st, o + parts[0].off), b: px(parts[1].t, st, o + parts[1].off), s: parts[2] ? px(parts[2].t, st, o + parts[2].off) : null, body: b, line: st.line, col: st.col }); continue;
      }
      if (/^do$/i.test(t)) { idx++; const b = parseBlock((l) => /^(end\s*do|enddo)$/.test(l)); if (idx >= stmts.length) E(st, 'Unexpected end of file: expecting END DO', 'Falta cerrar el DO con END DO.'); else idx++; body.push({ k: 'dowhile', c: { k: 'l', v: true }, body: b, line: st.line }); continue; }
      if (/^(end\s*do|enddo)$/i.test(t)) { E(st, 'Unexpected END DO statement at (1)', 'Este END DO no tiene un DO abierto.'); idx++; continue; }
      const n = parseSimple(st, t, 0); if (n) body.push(n); idx++;
    }
    return body;
  }

  function parseDecl(st) {
    const t = st.t; let m = t.match(/^(integer|real|logical|character|double\s+precision)\b/i); if (!m) return null;
    if (/^(real|integer|logical|character|double\s+precision)\b.*\bfunction\b/i.test(t)) return null;
    const ty = F_TYPES[m[1].toLowerCase().replace(/\s+/, ' ')]; let rest = t.slice(m[0].length).trim(), kind = null, len = 1;
    if (rest[0] === '(') { const e = fMatchParen(rest, 0); if (e < 0) { E(st, 'Syntax error in declaration at (1)', 'Falta cerrar un paréntesis.'); return { ents: [], skip: true }; } const inner = rest.slice(1, e).trim(); rest = rest.slice(e + 1).trim(); if (ty === 's') { const lm = inner.split(',')[0].replace(/^len\s*=\s*/i, '').trim(); len = lm === '*' ? 0 : parseInt(lm, 10) || 1; } else { const km = inner.replace(/^kind\s*=\s*/i, '').trim(); kind = parseInt(km, 10) || null; } }
    else if (rest[0] === '*' && /^\*\s*\d+/.test(rest)) { const mm = rest.match(/^\*\s*(\d+)/); if (ty === 's') len = parseInt(mm[1], 10); else kind = parseInt(mm[1], 10); rest = rest.slice(mm[0].length).trim(); }
    let attrs = '', ents = rest;
    const dc = fIndexTop(rest, '::'); if (dc >= 0) { attrs = rest.slice(0, dc); ents = rest.slice(dc + 2); } else if (rest[0] === ',') { E(st, 'Syntax error in declaration at (1)', 'Falta el :: en la declaración.'); return { ents: [], skip: true }; }
    const isParam = /\bparameter\b/i.test(attrs), dimA = attrs.match(/dimension\s*\(([^)]*)\)/i), intent = (attrs.match(/intent\s*\(\s*(\w+)\s*\)/i) || [])[1];
    const baseT = ty === 'r' && kind === 8 ? 'd' : ty;
    const out = [];
    fSplitTop(ents).forEach((p) => {
      const s = p.t.trim(); if (!s) return;
      const mm = s.match(/^([a-z_]\w*)\s*(\(([^)]*)\))?\s*(?:\*\s*(\d+))?\s*(?:=\s*(.*))?$/i);
      if (!mm) { E(st, 'Syntax error in data declaration at (1)', 'No entiendo esta declaración: ' + s); return; }
      const dimsS = mm[3] != null ? mm[3] : (dimA ? dimA[1] : null);
      out.push({ name: mm[1].toLowerCase(), t: baseT, len: mm[4] ? parseInt(mm[4], 10) : len, dims: dimsS ? fSplitTop(dimsS).map((d) => px(d.t, st, 0)) : null, init: mm[5] ? px(mm[5], st, t.indexOf('=') + 1) : null, param: isParam, intent, line: st.line, col: st.col });
    });
    return { ents: out };
  }
  function fIndexTop(s, tok) { let q = null; for (let i = 0; i < s.length - tok.length + 1; i++) { const c = s[i]; if (q) { if (c === q) q = null; continue; } if (c === "'" || c === '"') { q = c; continue; } if (s.startsWith(tok, i)) return i; } return -1; }

  function parseUnit(kind, name, params, rtype, resName, st0) {
    const u = { kind, name, params, rtype, resName, decls: [], body: [], implicitNone: false, line: st0.line, internals: [] };
    const bodyStmts = [];
    /* primero recolectamos sentencias hasta END / CONTAINS */
    while (idx < stmts.length) {
      const st = stmts[idx]; const t = st.t;
      if (isUEnd(t) || /^contains$/i.test(t)) break;
      if (/^implicit\s+none$/i.test(t)) { u.implicitNone = true; idx++; continue; }
      if (/^implicit\b/i.test(t) || /^use\b/i.test(t) || /^external\b/i.test(t) || /^save\b/i.test(t)) { idx++; continue; }
      if (/^(integer|real|logical|character|double\s+precision)\b/i.test(t) && !/\bfunction\b/i.test(t)) { const d = parseDecl(st); if (d) u.decls.push(...d.ents); idx++; continue; }
      break;
    }
    u.body = parseBlock((l) => isUEnd(l) || l === 'contains');
    /* sentencias de declaración que aparecieron entre ejecutables */
    if (idx < stmts.length && /^contains$/i.test(stmts[idx].t)) {
      idx++;
      while (idx < stmts.length && !isUEnd(stmts[idx].t)) {
        const st = stmts[idx], h = fHeader(st);
        if (!h) { E(st, 'Unclassifiable statement at (1)', 'Después de CONTAINS solo van subrutinas y funciones.'); idx++; continue; }
        idx++; const sub = parseUnit(h.kind, h.name, h.params, h.rtype, h.res, st); sub.internal = true; u.internals.push(sub);
      }
    }
    if (idx >= stmts.length) { E(st0, 'Unexpected end of file: expecting END ' + kind.toUpperCase(), 'Falta el END ' + (kind === 'program' ? 'PROGRAM' : kind === 'sub' ? 'SUBROUTINE' : 'FUNCTION') + ' al final.'); } else idx++;
    return u;
  }
  function fHeader(st) {
    let m = st.t.match(/^(?:recursive\s+)?subroutine\s+([a-z_]\w*)\s*(?:\(([^)]*)\))?\s*$/i);
    if (m) return { kind: 'sub', name: m[1].toLowerCase(), params: m[2] ? m[2].split(',').map((x) => x.trim().toLowerCase()).filter(Boolean) : [] };
    m = st.t.match(/^(?:(integer|real|logical|character|double\s+precision)\s*(?:\([^)]*\))?\s+)?(?:recursive\s+)?function\s+([a-z_]\w*)\s*\(([^)]*)\)\s*(?:result\s*\(\s*([a-z_]\w*)\s*\))?\s*$/i);
    if (m) return { kind: 'func', name: m[2].toLowerCase(), params: m[3].split(',').map((x) => x.trim().toLowerCase()).filter(Boolean), rtype: m[1] ? F_TYPES[m[1].toLowerCase().replace(/\s+/, ' ')] : null, res: m[4] ? m[4].toLowerCase() : null };
    return null;
  }

  while (idx < stmts.length) {
    const st = stmts[idx]; let m;
    if ((m = st.t.match(/^program\s+([a-z_]\w*)\s*$/i))) { idx++; main = parseUnit('program', m[1].toLowerCase(), [], null, null, st); units.push(main); continue; }
    const h = fHeader(st);
    if (h) { idx++; const u = parseUnit(h.kind, h.name, h.params, h.rtype, h.res, st); units.push(u); continue; }
    if (!main) { /* programa sin cabecera */
      const u = parseUnit('program', 'main', [], null, null, st); main = u; units.push(u); continue;
    }
    E(st, 'Unclassifiable statement at (1)', 'Hay texto suelto fuera del programa.'); idx++;
  }
  return { units, main };
}

/* ---------- chequeos de compilación ---------- */
function fTyName(t, len) { return { i: 'INTEGER(4)', r: 'REAL(4)', d: 'REAL(8)', l: 'LOGICAL(4)', s: 'CHARACTER(' + (len || 1) + ')' }[t] || '?'; }
function fCompile(src) {
  const errs = [], stmts = fStatements(src), srcLines = src.replace(/\r/g, '').split('\n');
  if (!stmts.length) { return { errors: [new FErr(1, 1, 'Empty file: nothing to compile', 'El archivo está vacío.')], prog: null }; }
  let parsed; try { parsed = fParseUnit(stmts, errs); } catch (e) { if (e instanceof FErr) { errs.push(e); return { errors: errs, prog: null, srcLines }; } throw e; }
  const all = {}; parsed.units.forEach((u) => { all[u.name] = u; u.internals.forEach((i) => { all[i.name] = i; }); });
  function check(u, host) {
    const sym = Object.create(null);
    u.decls.forEach((d) => { sym[d.name] = d; });
    const implicitT = (n) => (/^[i-n]/.test(n) ? 'i' : 'r');
    u.params.forEach((n) => { if (!sym[n]) sym[n] = { name: n, t: u.implicitNone ? null : implicitT(n), implicit: true }; });
    if (u.kind === 'func') { const rn = u.resName || u.name; if (!sym[rn]) sym[rn] = { name: rn, t: u.rtype || (u.implicitNone ? null : implicitT(rn)), implicit: true }; else if (!sym[rn].t) sym[rn].t = u.rtype; }
    u.sym = sym;
    if (u.implicitNone) u.params.forEach((n) => { if (!u.decls.find((d) => d.name === n)) errs.push(new FErr(u.line, ((srcLines[u.line - 1] || '').search(new RegExp('\\b' + n + '\\b', 'i')) + 1) || 1, "Symbol '" + n + "' at (1) has no IMPLICIT type", 'El argumento "' + n + '" no fue declarado dentro del procedimiento.')); });
    const look = (n) => sym[n] || (host && host.sym && host.sym[n]) || null;
    const bad = new Set();
    const wordCol = (line, w) => { const l = srcLines[line - 1] || ''; const m = new RegExp('\\b' + w + '\\b', 'i').exec(l); return m ? m.index + 1 : 1; };
    function ty(e, line) { /* tipo estático (o null si no se sabe) */
      switch (e.k) {
        case 'n': return e.ty; case 's': return 's'; case 'l': return 'l';
        case 'un': return e.op === '.not.' ? 'l' : ty(e.a, line);
        case 'bin': { const a = ty(e.a, line), b = ty(e.b, line);
          if (['==', '/=', '<', '>', '<=', '>=', '.and.', '.or.', '.eqv.', '.neqv.'].includes(e.op)) return 'l';
          if (e.op === '//') return 's';
          if (a === 's' || b === 's' || a === 'l' || b === 'l') { if (!bad.has(e)) { bad.add(e); errs.push(new FErr(line, wordCol(line, '[^\\s]') , "Operands of binary numeric operator '" + e.op + "' at (1) are " + fTyName(a) + '/' + fTyName(b), 'No se puede operar con ' + (a === 's' || b === 's' ? 'texto' : 'lógicos') + ' como si fueran números.')); } return null; }
          if (!a || !b) return a || b; const o = { i: 0, r: 1, d: 2 }; return o[a] >= o[b] ? a : b; }
        case 'ref': { const v = look(e.name); if (v) return v.t || null; const f = all[e.name]; if (f) return f.kind === 'func' ? (f.rtype || (f.sym && f.sym[f.resName || f.name] && f.sym[f.resName || f.name].t) || null) : null; return fIntrT(e, line); }
      } return null;
    }
    function fIntrT(e, line) {
      const n = e.name; if (['len', 'len_trim', 'index', 'size', 'int', 'nint', 'floor', 'ceiling'].includes(n)) return 'i'; if (['trim', 'adjustl'].includes(n)) return 's';
      if (['dble'].includes(n)) return 'd'; if (['abs', 'mod', 'modulo', 'min', 'max', 'sign', 'sum', 'product', 'maxval', 'minval', 'real', 'float'].includes(n)) { const a = e.args && e.args[0] && !e.args[0].kw ? ty(e.args[0], line) : null; return n === 'real' || n === 'float' ? (e.args && e.args[1] && e.args[1].e && e.args[1].e.v === 8 ? 'd' : 'r') : a; }
      return e.args && e.args[0] && !e.args[0].kw ? (ty(e.args[0], line) === 'd' ? 'd' : 'r') : 'r';
    }
    function walk(e, line) {
      if (!e) return;
      if (e.k === 'ido') { walk(e.a, line); walk(e.b, line); e.s && walk(e.s, line); e.items.forEach((x) => walk(x, line)); return; }
      if (e.k === 'bin') { walk(e.a, line); walk(e.b, line); ty(e, line); return; }
      if (e.k === 'un') { walk(e.a, line); return; }
      if (e.k === 'ref') {
        (e.args || []).forEach((a) => walk(a.kw ? a.e : a, line));
        const v = look(e.name);
        if (v) return;
        if (e.args && (F_INTR.includes(e.name) || all[e.name])) return;
        if (!e.args && F_INTR.includes(e.name) && ['epsilon', 'huge', 'tiny'].includes(e.name)) return;
        if (!e.args && all[e.name] && all[e.name].kind === 'func') return;
        if (e.args && !F_INTR.includes(e.name) && !all[e.name]) {
          if (u.implicitNone || true) { /* se trata como función externa no definida */ errs.push(new FErr(line, wordCol(line, e.name), "Function '" + e.name + "' at (1) has no IMPLICIT type", 'Usás "' + e.name + '(...)" pero no existe esa función ni un arreglo con ese nombre. ¿Está declarada?')); return; }
        }
        if (u.implicitNone) { if (!bad.has(e.name + line)) { bad.add(e.name + line); errs.push(new FErr(line, wordCol(line, e.name), "Symbol '" + e.name + "' at (1) has no IMPLICIT type", 'La variable "' + e.name + '" no fue declarada. Con IMPLICIT NONE hay que declarar todas (por ejemplo: real :: ' + e.name + ').')); } }
        else sym[e.name] = { name: e.name, t: implicitT(e.name), implicit: true };
      }
    }
    function visit(list) {
      list.forEach((s) => {
        switch (s.k) {
          case 'assign': {
            walk(s.lhs, s.line); walk(s.e, s.line);
            const v = look(s.lhs.name);
            if (v && v.param) errs.push(new FErr(s.line, wordCol(s.line, s.lhs.name), "Named constant '" + s.lhs.name + "' in variable definition context (assignment) at (1)", 'Es un parameter: su valor no se puede cambiar.'));
            const lt = v ? v.t : null, rt = ty(s.e, s.line);
            if (lt && rt && ((lt === 's') !== (rt === 's') || (lt === 'l') !== (rt === 'l'))) errs.push(new FErr(s.line, wordCol(s.line, s.lhs.name), 'Cannot convert ' + fTyName(rt, 1) + ' to ' + fTyName(lt, v && v.len) + ' at (1)', 'Estás asignando un ' + ({ s: 'texto', l: 'lógico', i: 'entero', r: 'real', d: 'real' }[rt]) + ' a una variable ' + ({ s: 'de texto', l: 'lógica', i: 'entera', r: 'real', d: 'real' }[lt]) + '.'));
            break; }
          case 'print': s.items.forEach((x) => walk(x, s.line)); break;
          case 'read': s.targets.forEach((x) => walk(x, s.line)); break;
          case 'call': s.args.forEach((x) => walk(x, s.line)); if (!all[s.name]) errs.push(new FErr(s.line, wordCol(s.line, s.name), "undefined reference to '" + s.name + "_' (link)", 'Llamás a la subrutina "' + s.name + '" pero no está definida en el programa.')); break;
          case 'if': s.branches.forEach((b) => { walk(b.c, s.line); visit(b.body); }); if (s.other) visit(s.other); break;
          case 'do': { walk(s.a, s.line); walk(s.b, s.line); s.s && walk(s.s, s.line); const v = look(s.v); if (!v) { if (u.implicitNone) errs.push(new FErr(s.line, wordCol(s.line, s.v), "Symbol '" + s.v + "' at (1) has no IMPLICIT type", 'La variable del DO ("' + s.v + '") no fue declarada. Ej: integer :: ' + s.v)); else sym[s.v] = { name: s.v, t: implicitT(s.v), implicit: true }; } visit(s.body); break; }
          case 'dowhile': walk(s.c, s.line); visit(s.body); break;
          case 'stop': s.e && walk(s.e, s.line); break;
        }
      });
    }
    u.decls.forEach((d) => { (d.dims || []).forEach((x) => walk(x, d.line)); d.init && walk(d.init, d.line); });
    visit(u.body);
    u.internals.forEach((i) => check(i, u));
  }
  parsed.units.forEach((u) => check(u, null));
  if (!parsed.main && !errs.length) errs.push(new FErr(1, 1, 'No program unit found', 'No hay un PROGRAM para ejecutar.'));
  errs.sort((a, b) => a.line - b.line);
  return { errors: errs, prog: errs.length ? null : parsed, srcLines };
}
function fFormatErrors(name, res) {
  const out = []; const shown = res.errors.slice(0, 6);
  shown.forEach((e) => {
    const src = res.srcLines ? (res.srcLines[e.line - 1] || '') : '';
    out.push(name + ':' + e.line + ':' + e.col + ':', '', String(e.line).padStart(5) + ' | ' + src, '      | ' + ' '.repeat(Math.max(0, e.col - 1)) + '1', 'Error: ' + e.msg);
    if (e.hint) out.push('  -> ' + e.hint);
    out.push('');
  });
  if (res.errors.length > shown.length) out.push('(y ' + (res.errors.length - shown.length) + ' errores más)', '');
  return out.join('\n');
}

/* ---------- formato de salida ---------- */
function fRealStr(v, dbl) {
  if (!isFinite(v)) return isNaN(v) ? 'NaN' : (v < 0 ? '-Infinity' : 'Infinity');
  if (v === 0) return Object.is(v, -0) ? '-' + (dbl ? '0.0000000000000000' : '0.00000000') : (dbl ? '0.0000000000000000' : '0.00000000');
  const sig = dbl ? 17 : 9, a = Math.abs(v);
  if (a >= 0.1 && a < Math.pow(10, sig)) { const ints = a < 1 ? 0 : Math.floor(Math.log10(a)) + 1; return v.toFixed(Math.max(0, sig - ints)); }
  const s = v.toExponential(sig - 1); const m = s.match(/^(-?[\d.]+)e([+-])(\d+)$/);
  return m[1] + (dbl ? 'E' : 'E') + m[2] + m[3].padStart(dbl ? 3 : 2, '0');
}
function fListItem(x) {
  switch (x.t) {
    case 'i': return String(x.v).padStart(12);
    case 'r': return fRealStr(x.v, false).padStart(13);
    case 'd': return fRealStr(x.v, true).padStart(21);
    case 'l': return x.v ? ' T' : ' F';
    case 's': return ' ' + x.v;
  } return '';
}
function fFmtParse(f) {
  let s = f.trim(); if (s[0] === '(' && s[s.length - 1] === ')') s = s.slice(1, -1);
  const out = [];
  fSplitTop(s).forEach((p) => {
    let t = p.t.trim(); if (!t) return; let m;
    if ((m = t.match(/^(\d*)\((.*)\)$/))) { const n = m[1] ? parseInt(m[1], 10) : 1; for (let i = 0; i < n; i++) out.push(...fFmtParse('(' + m[2] + ')')); return; }
    if ((m = t.match(/^(\d*)\s*x$/i))) { out.push({ d: 'x', n: m[1] ? parseInt(m[1], 10) : 1 }); return; }
    if (t === '/') { out.push({ d: '/' }); return; }
    if (/^['"]/.test(t)) { out.push({ d: 'lit', s: t.slice(1, -1) }); return; }
    if ((m = t.match(/^(\d*)([aAiIfFeEgGlL])(\d*)(?:\.(\d+))?$/))) { const n = m[1] ? parseInt(m[1], 10) : 1; for (let i = 0; i < n; i++) out.push({ d: m[2].toLowerCase(), w: m[3] ? parseInt(m[3], 10) : null, p: m[4] != null ? parseInt(m[4], 10) : null }); return; }
    throw new RunErr('Fortran runtime error: Unsupported format descriptor "' + t + '"');
  });
  return out;
}
function fFmtWrite(fmt, vals) {
  const items = fFmtParse(fmt); let vi = 0, out = '';
  const nextVal = () => (vi < vals.length ? vals[vi++] : null);
  const hasData = items.some((i) => 'aifeglw'.includes(i.d) && i.d.length === 1 && i.d !== 'x');
  let guard = 0;
  do {
    for (const it of items) {
      if (it.d === 'lit') out += it.s; else if (it.d === 'x') out += ' '.repeat(it.n); else if (it.d === '/') out += '\n';
      else {
        const x = nextVal(); if (!x) return out;
        out += fFmtItem(it, x);
      }
    }
    if (vi < vals.length) out += '\n';
  } while (hasData && vi < vals.length && ++guard < 1000);
  return out;
}
function fFmtItem(it, x) {
  const stars = (w) => '*'.repeat(w || 1);
  if (it.d === 'a') { const s = x.t === 's' ? x.v : (() => { throw new RunErr('Fortran runtime error: Expected CHARACTER for A edit descriptor'); })(); return it.w ? (s.length >= it.w ? s.slice(0, it.w) : s.padStart(it.w)) : s; }
  if (it.d === 'l') { if (x.t !== 'l') throw new RunErr('Fortran runtime error: Expected LOGICAL for L edit descriptor'); return (x.v ? 'T' : 'F').padStart(it.w || 1); }
  if (x.t === 's' || x.t === 'l') throw new RunErr('Fortran runtime error: Expected numeric for ' + it.d.toUpperCase() + ' edit descriptor');
  if (it.d === 'i') { if (x.t !== 'i') throw new RunErr('Fortran runtime error: Expected INTEGER for I edit descriptor'); const s = String(x.v); return it.w ? (s.length > it.w ? stars(it.w) : s.padStart(it.w)) : s; }
  if (it.d === 'f' || (it.d === 'g' && Math.abs(x.v) >= 0.1 && Math.abs(x.v) < 1e6)) { const d = it.p != null ? it.p : 6; let s = Number(x.v).toFixed(d); if (it.w && s.length > it.w && /^0\./.test(s)) s = s.slice(1); if (it.w && s.length > it.w) return stars(it.w); return it.w ? s.padStart(it.w) : s; }
  if (it.d === 'e' || it.d === 'g') {
    const d = it.p != null ? it.p : 6, v = x.v; if (v === 0) { const s = '0.' + '0'.repeat(d) + 'E+00'; return it.w ? s.padStart(it.w) : s; }
    let e = Math.floor(Math.log10(Math.abs(v))) + 1, m = v / Math.pow(10, e); let ms = Math.abs(m).toFixed(d); if (parseFloat(ms) >= 1) { e++; m = v / Math.pow(10, e); ms = Math.abs(m).toFixed(d); }
    const s = (v < 0 ? '-' : '') + ms + 'E' + (e < 0 ? '-' : '+') + String(Math.abs(e)).padStart(2, '0'); return it.w ? (s.length > it.w ? stars(it.w) : s.padStart(it.w)) : s;
  }
  return '';
}

/* ---------- ejecución ---------- */
const FI = (v) => ({ t: 'i', v: v | 0 }), FR = (v) => ({ t: 'r', v: Math.fround(v) }), FD = (v) => ({ t: 'd', v }), FL = (v) => ({ t: 'l', v: !!v }), FS = (v) => ({ t: 's', v });
const F_RANK = { i: 0, r: 1, d: 2 };
function fConv(val, t, len) { /* asigna valor a variable de tipo t */
  if (t === 's') { if (val.t !== 's') throw new RunErr('Fortran runtime error: Cannot assign a non-character to a character variable'); const L = len || 1; return FS(val.v.length >= L ? val.v.slice(0, L) : val.v.padEnd(L)); }
  if (t === 'l') { if (val.t !== 'l') throw new RunErr('Fortran runtime error: Cannot assign a non-logical to a logical variable'); return FL(val.v); }
  if (val.t === 's' || val.t === 'l') throw new RunErr('Fortran runtime error: Cannot assign a ' + (val.t === 's' ? 'character' : 'logical') + ' value to a numeric variable');
  if (t === 'i') return FI(Math.trunc(val.v)); if (t === 'r') return FR(val.v); return FD(val.v);
}
function fDefault(t, len) { return t === 'i' ? FI(0) : t === 'r' ? FR(0) : t === 'd' ? FD(0) : t === 'l' ? FL(false) : FS(' '.repeat(len || 1)); }
function fLookup(env, name) { for (let e = env; e; e = e.parent) { if (e.vars[name]) return e.vars[name]; } return null; }
function fTypeOfImplicit(name) { return /^[i-n]/.test(name) ? 'i' : 'r'; }

function fArith(op, a, b) {
  if (a.t === 's' || b.t === 's' || a.t === 'l' || b.t === 'l') throw new RunErr('Fortran runtime error: invalid operands for ' + op);
  const t = F_RANK[a.t] >= F_RANK[b.t] ? a.t : b.t; const x = a.v, y = b.v; let r;
  switch (op) {
    case '+': r = x + y; break; case '-': r = x - y; break; case '*': r = x * y; break;
    case '/': if (t === 'i') { if (y === 0) throw new RunErr('Program received signal SIGFPE: Floating-point exception - erroneous arithmetic operation.', true); r = Math.trunc(x / y); } else r = x / y; break;
    case '**': if (t === 'i') { r = y < 0 ? (x === 1 ? 1 : x === -1 ? (y % 2 ? -1 : 1) : 0) : Math.pow(x, y); } else r = Math.pow(x, y); break;
  }
  return t === 'i' ? FI(r) : t === 'r' ? FR(r) : FD(r);
}
function fCmp(op, a, b) {
  if (a.t === 's' && b.t === 's') { const L = Math.max(a.v.length, b.v.length), x = a.v.padEnd(L), y = b.v.padEnd(L); return FL(op === '==' ? x === y : op === '/=' ? x !== y : op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y); }
  if (a.t === 's' || b.t === 's' || a.t === 'l' || b.t === 'l') throw new RunErr('Fortran runtime error: cannot compare values of different type');
  const x = a.v, y = b.v; return FL(op === '==' ? x === y : op === '/=' ? x !== y : op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y);
}

function frun(prog, io) {
  const ctx = { io, steps: 0, max: 5e6, units: {}, prog };
  prog.units.forEach((u) => { ctx.units[u.name] = u; u.internals.forEach((i) => { ctx.units[i.name] = i; }); });
  const rt = (m) => new RunErr('Fortran runtime error: ' + m);
  function runSync(gen) { let r = gen.next(); while (!r.done) { if (r.value && r.value.read) throw rt('READ dentro de una función no está soportado'); r = gen.next(); } return r.value; }
  function cellOf(env, name, create, tHint) {
    let c = fLookup(env, name); if (c) return c; if (!create) return null;
    c = { t: tHint || fTypeOfImplicit(name), v: fDefault(tHint || fTypeOfImplicit(name)), len: 1, implicit: true }; env.vars[name] = c; return c;
  }
  function elemIndex(c, name, idxVals) {
    if (!c.dims) throw rt("'" + name + "' no es un arreglo");
    if (idxVals.length !== c.dims.length) throw rt("Rank mismatch in array reference for '" + name + "'");
    let off = 0, mult = 1;
    for (let d = 0; d < c.dims.length; d++) { const i = idxVals[d]; if (i < 1) throw rt("Index '" + i + "' of dimension " + (d + 1) + " of array '" + name + "' below lower bound of 1"); if (i > c.dims[d]) throw rt("Index '" + i + "' of dimension " + (d + 1) + " of array '" + name + "' above upper bound of " + c.dims[d]); off += (i - 1) * mult; mult *= c.dims[d]; }
    return off;
  }
  function arrOf(e, env) { const c = cellOf(env, e.name, false); return c && c.dims ? c : null; }
  function evalE(e, env) {
    switch (e.k) {
      case 'n': return e.ty === 'i' ? FI(e.v) : e.ty === 'r' ? FR(e.v) : FD(e.v);
      case 's': return FS(e.v); case 'l': return FL(e.v);
      case 'un': { const a = evalE(e.a, env); if (e.op === '.not.') { if (a.t !== 'l') throw rt('.NOT. necesita un valor lógico'); return FL(!a.v); } if (a.t === 's' || a.t === 'l') throw rt('signo menos sobre un valor no numérico'); return a.t === 'i' ? FI(-a.v) : a.t === 'r' ? FR(-a.v) : FD(-a.v); }
      case 'bin': {
        const a = evalE(e.a, env);
        if (e.op === '.and.' || e.op === '.or.') { const b = evalE(e.b, env); if (a.t !== 'l' || b.t !== 'l') throw rt('operador lógico con valores no lógicos'); return FL(e.op === '.and.' ? a.v && b.v : a.v || b.v); }
        const b = evalE(e.b, env);
        if (e.op === '.eqv.') return FL(a.v === b.v); if (e.op === '.neqv.') return FL(a.v !== b.v);
        if (e.op === '//') { if (a.t !== 's' || b.t !== 's') throw rt('// necesita texto'); return FS(a.v + b.v); }
        if (['==', '/=', '<', '>', '<=', '>='].includes(e.op)) return fCmp(e.op, a, b);
        return fArith(e.op, a, b);
      }
      case 'ref': {
        const c = cellOf(env, e.name, false);
        if (c) {
          if (!e.args) { if (c.dims) throw rt("el arreglo '" + e.name + "' se usó sin índice"); return c.v; }
          if (c.dims) { const iv = e.args.map((a) => { const v = evalE(a, env); if (v.t !== 'i') throw rt('el índice de un arreglo debe ser entero'); return v.v; }); return c.arr[elemIndex(c, e.name, iv)]; }
        }
        const u = ctx.units[e.name];
        if (u && u.kind === 'func') return callFunc(u, e.args || [], env);
        if (e.args || ['epsilon', 'huge', 'tiny'].includes(e.name)) return intrinsic(e, env);
        if (u) throw rt("'" + e.name + "' no es una función");
        return cellOf(env, e.name, true).v;
      }
    } throw rt('expresión no soportada');
  }
  function arg0(e, env, k) { return evalE(e.args[k].kw ? e.args[k].e : e.args[k], env); }
  function num(x, nm) { if (x.t === 's' || x.t === 'l') throw rt(nm + ' necesita un argumento numérico'); return x; }
  function rtype(x) { return x.t === 'd' ? 'd' : 'r'; }
  function mk(t, v) { return t === 'i' ? FI(v) : t === 'r' ? FR(v) : FD(v); }
  function intrinsic(e, env) {
    const n = e.name, na = e.args ? e.args.length : 0;
    const need = (k) => { if (na < k) throw rt(n + ' necesita al menos ' + k + ' argumento(s)'); };
    switch (n) {
      case 'epsilon': return FR(1.1920929e-7); case 'huge': return FI(2147483647); case 'tiny': return FR(1.1754944e-38);
      case 'sqrt': { need(1); const x = num(arg0(e, env, 0), n); if (x.v < 0) return mk(rtype(x), NaN); return mk(rtype(x), Math.sqrt(x.v)); }
      case 'abs': { need(1); const x = num(arg0(e, env, 0), n); return mk(x.t, Math.abs(x.v)); }
      case 'sin': case 'cos': case 'tan': case 'asin': case 'acos': case 'atan': case 'exp': case 'log': case 'log10': case 'sinh': case 'cosh': case 'tanh': { need(1); const x = num(arg0(e, env, 0), n); return mk(rtype(x), Math[n](x.v)); }
      case 'atan2': { need(2); const y = num(arg0(e, env, 0), n), x = num(arg0(e, env, 1), n); return mk(y.t === 'd' || x.t === 'd' ? 'd' : 'r', Math.atan2(y.v, x.v)); }
      case 'mod': case 'modulo': { need(2); const a = num(arg0(e, env, 0), n), b = num(arg0(e, env, 1), n); if (b.v === 0 && a.t === 'i' && b.t === 'i') throw new RunErr('Program received signal SIGFPE: Floating-point exception - erroneous arithmetic operation.', true); const t = F_RANK[a.t] >= F_RANK[b.t] ? a.t : b.t; let r = a.v % b.v; if (n === 'modulo' && r !== 0 && (r < 0) !== (b.v < 0)) r += b.v; return mk(t, r); }
      case 'min': case 'max': { need(2); let best = null; for (let k = 0; k < na; k++) { const x = num(arg0(e, env, k), n); if (!best) best = x; else { const t = F_RANK[best.t] >= F_RANK[x.t] ? best.t : x.t; best = mk(t, n === 'min' ? Math.min(best.v, x.v) : Math.max(best.v, x.v)); } } return best; }
      case 'int': { need(1); return FI(Math.trunc(num(arg0(e, env, 0), n).v)); }
      case 'nint': { need(1); const v = num(arg0(e, env, 0), n).v; return FI(v < 0 ? -Math.round(-v) : Math.round(v)); }
      case 'floor': { need(1); return FI(Math.floor(num(arg0(e, env, 0), n).v)); } case 'ceiling': { need(1); return FI(Math.ceil(num(arg0(e, env, 0), n).v)); }
      case 'real': case 'float': { need(1); const x = num(arg0(e, env, 0), n); const k = na > 1 ? arg0(e, env, 1).v : 4; return k === 8 ? FD(x.v) : FR(x.v); }
      case 'dble': { need(1); return FD(num(arg0(e, env, 0), n).v); }
      case 'sign': { need(2); const a = num(arg0(e, env, 0), n), b = num(arg0(e, env, 1), n); return mk(a.t, (b.v < 0 || Object.is(b.v, -0) ? -1 : 1) * Math.abs(a.v)); }
      case 'len': { need(1); const x = arg0(e, env, 0); if (x.t !== 's') throw rt('len necesita texto'); return FI(x.v.length); }
      case 'len_trim': { need(1); const x = arg0(e, env, 0); return FI(x.v.replace(/\s+$/, '').length); }
      case 'trim': { need(1); const x = arg0(e, env, 0); return FS(x.v.replace(/\s+$/, '')); }
      case 'adjustl': { need(1); const x = arg0(e, env, 0); const t = x.v.replace(/^\s+/, ''); return FS(t.padEnd(x.v.length)); }
      case 'index': { need(2); return FI(arg0(e, env, 0).v.indexOf(arg0(e, env, 1).v) + 1); }
      case 'size': case 'sum': case 'product': case 'maxval': case 'minval': {
        need(1); const a = e.args[0].kw ? e.args[0].e : e.args[0]; const c = a.k === 'ref' && !a.args ? arrOf(a, env) : null; if (!c) throw rt(n + ' necesita un arreglo');
        if (n === 'size') return FI(c.arr.length);
        let acc = n === 'product' ? 1 : n === 'sum' ? 0 : (n === 'maxval' ? -Infinity : Infinity);
        c.arr.forEach((x) => { acc = n === 'sum' ? acc + x.v : n === 'product' ? acc * x.v : n === 'maxval' ? Math.max(acc, x.v) : Math.min(acc, x.v); });
        return mk(c.t, acc);
      }
    }
    throw rt("función '" + n + "' no soportada");
  }
  function bindArg(a, env) { /* devuelve la celda que ve el procedimiento llamado */
    const x = a.kw ? a.e : a;
    if (x.k === 'ref') {
      const c = cellOf(env, x.name, false);
      if (c && !x.args) { if (c.dims) return c; return c; }
      if (c && c.dims && x.args) { const iv = x.args.map((q) => evalE(q, env).v); const off = elemIndex(c, x.name, iv); const tmp = { t: c.t, v: c.arr[off], len: c.len, back: (nv) => { c.arr[off] = fConv(nv, c.t, c.len); } }; return tmp; }
    }
    const v = evalE(x, env); return { t: v.t === 'r' || v.t === 'd' || v.t === 'i' || v.t === 'l' || v.t === 's' ? v.t : 'r', v, len: v.t === 's' ? v.v.length : 1, temp: true };
  }
  function* callUnit(u, args, env) {
    const nenv = { vars: Object.create(null), parent: u.internal ? fHost(env) : null };
    if (args.length > u.params.length) throw rt("demasiados argumentos al llamar a '" + u.name + "'");
    const bound = args.map((a) => bindArg(a, env));
    u.params.forEach((p, i) => { if (bound[i]) nenv.vars[p] = bound[i]; });
    if (u.kind === 'func') { const rn = u.resName || u.name; const d = u.decls.find((x) => x.name === rn); const t = (d && d.t) || u.rtype || fTypeOfImplicit(rn); nenv.vars[rn] = { t, v: fDefault(t, d && d.len), len: d ? d.len : 1 }; }
    yield* declare(u, nenv);
    u.params.forEach((p, i) => { const c = nenv.vars[p]; if (c && c.temp && !c.v) c.v = fDefault(c.t); });
    const sig = yield* execBlock(u.body, nenv);
    bound.forEach((b) => { if (b.back) b.back(b.v); });
    if (u.kind === 'func') { const rn = u.resName || u.name; return nenv.vars[rn].v; }
    return sig;
  }
  function fHost(env) { for (let e = env; e; e = e.parent) if (e.isMain) return e; return env; }
  function callFunc(u, args, env) { return runSync(callUnit(u, args, env)); }
  function* declare(u, env) {
    for (const d of u.decls) {
      const existing = env.vars[d.name];
      if (existing && u.params.includes(d.name)) { if (d.dims && !existing.dims) { /* tamaño explícito de un arreglo recibido */ } if (d.t !== existing.t && !existing.temp) existing.t = d.t; if (existing.temp) { existing.t = d.t; existing.len = d.len; if (existing.v) existing.v = fConv(existing.v, d.t, d.len); } if (d.dims && existing.dims) { /* ok */ } continue; }
      if (existing && u.kind === 'func' && d.name === (u.resName || u.name)) { existing.t = d.t; existing.len = d.len; existing.v = fDefault(d.t, d.len); continue; }
      const cell = { t: d.t, len: d.len, param: d.param };
      if (d.dims) { cell.dims = d.dims.map((x) => { const v = evalE(x, env); if (v.t !== 'i') throw rt('dimensión de arreglo no entera'); return v.v; }); const total = cell.dims.reduce((a, b) => a * b, 1); cell.arr = []; for (let i = 0; i < total; i++) cell.arr.push(fDefault(d.t, d.len)); }
      else cell.v = fDefault(d.t, d.len);
      env.vars[d.name] = cell;
      if (d.init) { const v = evalE(d.init, env); if (cell.dims) cell.arr = cell.arr.map(() => fConv(v, d.t, d.len)); else cell.v = fConv(v, d.t, d.len); }
    }
  }
  function store(lhs, val, env) {
    const c = cellOf(env, lhs.name, true);
    if (c.dims) { if (!lhs.args) throw rt("el arreglo '" + lhs.name + "' se usó sin índice"); const iv = lhs.args.map((a) => evalE(a, env).v); c.arr[elemIndex(c, lhs.name, iv)] = fConv(val, c.t, c.len); return; }
    c.v = fConv(val, c.t, c.len);
  }
  function* readValues(targets, env) {
    let toks = [];
    const feed = function* () { for (;;) { if (ctx.io.aborted()) throw new RunErr('', false); const line = yield { read: true }; toks = String(line).trim().split(/[\s,]+/).filter(Boolean); if (toks.length) return; } };
    let first = true;
    for (let i = 0; i < targets.length; i++) {
      const tg = targets[i];
      if (!toks.length || first) { if (first || !toks.length) yield* feed(); first = false; }
      const c = cellOf(env, tg.name, true); const tt = c.t; const raw = toks.shift();
      let val;
      if (tt === 'i') { if (!/^[+-]?\d+$/.test(raw)) throw rt('Bad integer for item ' + (i + 1) + ' in list input'); val = FI(parseInt(raw, 10)); }
      else if (tt === 'r' || tt === 'd') { if (!/^[+-]?(\d+\.?\d*|\.\d+)([eEdD][+-]?\d+)?$/.test(raw)) throw rt('Bad real number in item ' + (i + 1) + ' of list input'); const x = parseFloat(raw.replace(/[dD]/, 'e')); val = tt === 'r' ? FR(x) : FD(x); }
      else if (tt === 'l') { if (!/^\.?[tTfF]/.test(raw)) throw rt('Bad logical value in item ' + (i + 1) + ' of list input'); val = FL(/^\.?[tT]/.test(raw)); }
      else val = FS(raw);
      store(tg, val, env);
    }
  }
  function expandItem(it, env, out) {
    if (it.k === 'ido') {
      const a = evalE(it.a, env).v, b = evalE(it.b, env).v, s = it.s ? evalE(it.s, env).v : 1; if (s === 0) throw rt('paso 0 en un do implícito');
      const c = cellOf(env, it.v, true, 'i');
      for (let x = a; s > 0 ? x <= b : x >= b; x += s) { c.v = FI(x); it.items.forEach((q) => expandItem(q, env, out)); }
      return;
    }
    if (it.k === 'ref' && !it.args) { const c = cellOf(env, it.name, false); if (c && c.dims) { c.arr.forEach((x) => out.push(x)); return; } }
    out.push(evalE(it, env));
  }
  function* execBlock(stmts, env) {
    for (const s of stmts) {
      if (++ctx.steps > ctx.max) throw rt('el programa ejecutó demasiadas instrucciones (¿un ciclo que no termina? Probá Ctrl+C)');
      if ((ctx.steps & 1023) === 0) { yield { tick: 1 }; if (ctx.io.aborted()) throw new RunErr('', false); }
      switch (s.k) {
        case 'assign': store(s.lhs, evalE(s.e, env), env); break;
        case 'print': {
          const vals = []; s.items.forEach((it) => expandItem(it, env, vals));
          const text = s.fmt != null ? fFmtWrite(s.fmt, vals) : vals.map(fListItem).join(''); ctx.io.out(text + (s.adv ? '\n' : '')); break;
        }
        case 'read': yield* readValues(s.targets, env); break;
        case 'if': { let done = false; for (const b of s.branches) { const c = evalE(b.c, env); if (c.t !== 'l') throw rt('la condición del IF debe ser lógica'); if (c.v) { const r = yield* execBlock(b.body, env); if (r) return r; done = true; break; } } if (!done && s.other) { const r = yield* execBlock(s.other, env); if (r) return r; } break; }
        case 'do': {
          const a = evalE(s.a, env), b = evalE(s.b, env), st = s.s ? evalE(s.s, env) : FI(1); if (st.v === 0) throw rt('el paso del DO no puede ser cero');
          const c = cellOf(env, s.v, true); const cnt = Math.max(0, Math.floor((b.v - a.v + st.v) / st.v)); let cur = a.v;
          for (let n = 0; n < cnt; n++) { c.v = fConv(FD(cur), c.t, c.len); const r = yield* execBlock(s.body, env); if (r === 'exit') break; if (r === 'return' || r === 'stop') return r; cur += st.v; }
          c.v = fConv(FD(a.v + cnt * st.v), c.t, c.len); break;
        }
        case 'dowhile': { for (;;) { const c = evalE(s.c, env); if (c.t !== 'l') throw rt('la condición de DO WHILE debe ser lógica'); if (!c.v) break; const r = yield* execBlock(s.body, env); if (r === 'exit') break; if (r === 'return' || r === 'stop') return r; if ((++ctx.steps & 1023) === 0) { yield { tick: 1 }; if (ctx.io.aborted()) throw new RunErr('', false); } } break; }
        case 'exit': return 'exit'; case 'cycle': return 'cycle'; case 'return': return 'return';
        case 'stop': { if (s.e) { const v = evalE(s.e, env); ctx.io.out((v.t === 's' ? v.v : 'STOP ' + v.v) + '\n'); } return 'stop'; }
        case 'call': { const u = ctx.units[s.name]; if (!u || u.kind !== 'sub') throw rt("'" + s.name + "' no es una subrutina"); const r = yield* callUnit(u, s.args, env); if (r === 'stop') return 'stop'; break; }
      }
    }
    return null;
  }
  return (async () => {
    const main = prog.main, env = { vars: Object.create(null), parent: null, isMain: true };
    const gen = (function* () { yield* declare(main, env); const r = yield* execBlock(main.body, env); return r; })();
    try {
      let r = gen.next();
      while (!r.done) {
        if (r.value && r.value.read) { const line = await io.read(); if (line === null) throw new RunErr('', false); r = gen.next(line); }
        else { await new Promise((res) => setTimeout(res, 0)); r = gen.next(); }
      }
      return { stop: r.value === 'stop', error: null };
    } catch (e) {
      if (e instanceof RunErr) return { stop: false, error: e.msg ? e : null, aborted: !e.msg };
      throw e;
    }
  })();
}
