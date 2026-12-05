/* Derivera mera – tolkning, beräkning och rättning av matematiska uttryck.
   Skrivsätt som stöds: sin 3x, sin(3x), cos^2 3x, ln x^2, e^2x, e^(2x), e^-x^2, 2/3x (= 2/(3x)),
   sqrt(x), √x, π/pi, decimalkomma, implicit multiplikation (2x, x e^x, 3(x+1)). Allt i radianer. */

const M = (() => {
  const FN = ['sqrt', 'sin', 'cos', 'tan', 'ln', 'lg', 'log', 'exp', 'abs'];

  class MathErr extends Error {}
  const fail = (m) => { throw new MathErr(m); };

  function normalize(s) {
    return String(s)
      .replace(/[−–—]/g, '-').replace(/[·⋅×∙]/g, '*').replace(/÷/g, '/')
      .replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/²/g, '^2').replace(/³/g, '^3')
      .replace(/[′’´`]/g, "'").replace(/\*\*/g, '^');
  }

  function tokenize(src) {
    const s = normalize(src);
    const out = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { if (out.length) out[out.length - 1].sp = true; i++; continue; }
      if (/[0-9.,]/.test(c)) {
        let j = i;
        while (j < s.length && /[0-9]/.test(s[j])) j++;
        if ((s[j] === '.' || s[j] === ',') && /[0-9]/.test(s[j + 1] || '')) { j++; while (j < s.length && /[0-9]/.test(s[j])) j++; }
        if (j === i) fail(c === ',' ? 'Ett kommatecken står ensamt. Skriv decimaltal som 1,5.' : 'Oväntad punkt.');
        out.push({ t: 'num', v: parseFloat(s.slice(i, j).replace(',', '.')) });
        i = j; continue;
      }
      if (/[a-zA-Z]/.test(c)) {
        let j = i;
        while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
        let w = s.slice(i, j).toLowerCase();
        i = j;
        while (w.length) {
          const f = FN.find((n) => w.startsWith(n));
          if (f) { out.push({ t: 'fn', v: f }); w = w.slice(f.length); continue; }
          if (w.startsWith('pi')) { out.push({ t: 'id', v: 'pi' }); w = w.slice(2); continue; }
          out.push({ t: 'id', v: w[0] }); w = w.slice(1);
        }
        continue;
      }
      if ('+-*/^'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
      if ('([{'.includes(c)) { out.push({ t: 'op', v: '(' }); i++; continue; }
      if (')]}'.includes(c)) { out.push({ t: 'op', v: ')' }); i++; continue; }
      if (c === "'") fail('Skriv bara det som står efter likhetstecknet.');
      fail('Jag förstår inte tecknet ”' + c + '”.');
    }
    return out;
  }

  function parse(src) {
    const toks = tokenize(src);
    if (!toks.length) fail('Skriv något först.');
    let p = 0;
    const peek = () => toks[p];
    const isOp = (v) => toks[p] && toks[p].t === 'op' && toks[p].v === v;
    const startsAtom = (t) => t && (t.t === 'num' || t.t === 'id' || t.t === 'fn' || (t.t === 'op' && t.v === '('));

    function expr() {
      let a = term();
      while (isOp('+') || isOp('-')) {
        const o = toks[p++].v;
        const b = term();
        a = { k: o === '+' ? 'add' : 'sub', a, b };
      }
      return a;
    }
    function term() {
      let a = unary();
      while (isOp('*') || isOp('/')) {
        const o = toks[p++].v;
        const b = unary();
        a = { k: o === '*' ? 'mul' : 'div', a, b };
      }
      return a;
    }
    function unary() {
      if (isOp('-')) { p++; return { k: 'neg', a: unary() }; }
      if (isOp('+')) { p++; return unary(); }
      return implicit();
    }
    // Implicit multiplikation binder hårdare än * och /, som på de flesta räknare: 2/3x = 2/(3x).
    function implicit() {
      let a = power();
      while (startsAtom(peek())) {
        const b = power();
        a = { k: 'mul', a, b, imp: true };
      }
      return a;
    }
    function power() {
      const base = atom();
      if (isOp('^')) {
        p++;
        const isE = base.k === 'var' && base.n === 'e';
        return { k: 'pow', a: base, b: exponent(isE) };
      }
      return base;
    }
    function exponent(isE) {
      if (isOp('-')) { p++; return { k: 'neg', a: exponent(isE) }; }
      if (isOp('+')) { p++; return exponent(isE); }
      if (!isE) return power();
      // e^2x betyder e^(2x): ta med tal och variabler som sitter ihop utan mellanslag.
      const first = peek();
      if (first && (first.t === 'fn' || (first.t === 'op' && first.v === '('))) return power();
      let a = power();
      while (true) {
        const prev = toks[p - 1];
        const t = peek();
        if (!t || prev.sp || !(t.t === 'num' || t.t === 'id')) break;
        if (t.t === 'id' && t.v === 'e') break;
        a = { k: 'mul', a, b: power(), imp: true };
      }
      return a;
    }
    function atom() {
      const t = peek();
      if (!t) fail('Uttrycket tar slut för tidigt.');
      if (t.t === 'num') { p++; return { k: 'num', v: t.v }; }
      if (t.t === 'id') { p++; return { k: 'var', n: t.v }; }
      if (t.t === 'op' && t.v === '(') {
        p++;
        if (isOp(')')) fail('Tomma parenteser. Skriv något mellan dem.');
        const e = expr();
        if (!isOp(')')) fail('En parentes är inte stängd.');
        p++;
        return { k: 'par', a: e };
      }
      if (t.t === 'fn') {
        p++;
        let pw = null;
        if (isOp('^')) { p++; pw = exponent(false); } // sin^2 x
        let arg;
        if (isOp('(')) {
          arg = atom();
        } else {
          // Argument utan parentes: tal och variabler fram till nästa funktion, operator eller parentes.
          if (isOp('-')) { p++; arg = { k: 'neg', a: fnArg() }; } else arg = fnArg();
        }
        let node = { k: 'fn', f: t.v, a: arg };
        if (pw) node = { k: 'pow', a: node, b: pw };
        return node;
      }
      if (t.t === 'op' && t.v === ')') fail('Det finns en parentes för mycket.');
      fail('Något saknas före ”' + t.v + '”.');
    }
    function fnArg() {
      const t = peek();
      if (!t || !(t.t === 'num' || t.t === 'id' || t.t === 'fn')) fail('Funktionen saknar något att verka på.');
      if (t.t === 'fn') return atom();
      let a = power();
      while (peek() && (peek().t === 'num' || peek().t === 'id')) a = { k: 'mul', a, b: power(), imp: true };
      return a;
    }

    const tree = expr();
    if (p < toks.length) {
      const t = toks[p];
      fail(t.t === 'op' && t.v === ')' ? 'Det finns en parentes för mycket.' : 'Jag förstår inte slutet av uttrycket.');
    }
    return tree;
  }

  const unwrap = (n) => (n && n.k === 'par' ? unwrap(n.a) : n);

  function evaluate(n, env) {
    switch (n.k) {
      case 'num': return n.v;
      case 'par': return evaluate(n.a, env);
      case 'var':
        if (n.n === 'e') return Math.E;
        if (n.n === 'pi') return Math.PI;
        if (env && n.n in env) return env[n.n];
        throw new MathErr('Okänd variabel: ' + n.n);
      case 'neg': return -evaluate(n.a, env);
      case 'add': return evaluate(n.a, env) + evaluate(n.b, env);
      case 'sub': return evaluate(n.a, env) - evaluate(n.b, env);
      case 'mul': return evaluate(n.a, env) * evaluate(n.b, env);
      case 'div': return evaluate(n.a, env) / evaluate(n.b, env);
      case 'pow': {
        const a = evaluate(n.a, env), b = evaluate(n.b, env);
        if (a < 0 && !Number.isInteger(b)) {
          // Udda rötter av negativa tal, t.ex. (-8)^(1/3)
          const inv = 1 / b;
          if (Math.abs(inv - Math.round(inv)) < 1e-9 && Math.round(inv) % 2) return -Math.pow(-a, b);
        }
        return Math.pow(a, b);
      }
      case 'fn': {
        const x = evaluate(n.a, env);
        switch (n.f) {
          case 'sqrt': return Math.sqrt(x);
          case 'sin': return Math.sin(x);
          case 'cos': return Math.cos(x);
          case 'tan': return Math.tan(x);
          case 'ln': return Math.log(x);
          case 'lg': case 'log': return Math.log10(x);
          case 'exp': return Math.exp(x);
          case 'abs': return Math.abs(x);
        }
      }
    }
    return NaN;
  }

  function vars(n, set = new Set()) {
    if (!n) return set;
    if (n.k === 'var' && n.n !== 'e' && n.n !== 'pi') set.add(n.n);
    ['a', 'b'].forEach((key) => { if (n[key] && typeof n[key] === 'object') vars(n[key], set); });
    return set;
  }

  /* ---------- LaTeX för förhandsvisning ---------- */
  const PREC = { add: 1, sub: 1, neg: 2, mul: 2, div: 3, pow: 4, fn: 5, num: 6, var: 6, par: 6 };
  function prec(n) { n = unwrap(n); return n.k === 'num' && n.v < 0 ? 2 : PREC[n.k]; }
  function numTex(v) {
    if (!isFinite(v)) return '\\text{?}';
    let s = String(+v.toPrecision(12));
    if (s.includes('e')) return s;
    return s.replace('.', '{,}');
  }
  function simpleArg(n) {
    n = unwrap(n);
    if (n.k === 'num' || n.k === 'var') return true;
    if (n.k === 'pow') return simpleArg(n.a) && (unwrap(n.a).k !== 'fn');
    if (n.k === 'mul' && n.imp) return simpleArg(n.a) && simpleArg(n.b);
    return false;
  }
  function wrap(s) { return '\\left(' + s + '\\right)'; }
  let expDepth = 0;
  function sup(n) { expDepth++; try { return '^{' + tex(unwrap(n)) + '}'; } finally { expDepth--; } }
  const isVarish = (z) => z.k === 'var' || (z.k === 'pow' && unwrap(z.a).k === 'var');
  function tex(n) {
    switch (n.k) {
      case 'num': return numTex(n.v);
      case 'par': return tex(n.a);
      case 'var': return n.n === 'pi' ? '\\pi ' : n.n;
      case 'neg': return '-' + (prec(n.a) < 2 || unwrap(n.a).k === 'neg' ? wrap(tex(n.a)) : tex(n.a));
      case 'add': {
        const b = unwrap(n.b);
        return tex(n.a) + (b.k === 'neg' ? wrap(tex(b)) : '+' + tex(n.b));
      }
      case 'sub': return tex(n.a) + '-' + (prec(n.b) <= 2 ? wrap(tex(n.b)) : tex(n.b));
      case 'mul': {
        const A = unwrap(n.a), B = unwrap(n.b);
        const ta = prec(A) < 2 ? wrap(tex(A)) : tex(A);
        let tb = prec(B) < 2 || B.k === 'neg' ? wrap(tex(B)) : tex(B);
        const needDot = !n.imp || B.k === 'num' || (B.k === 'pow' && unwrap(B.a).k === 'num');
        const tight = (A.k === 'num' || isVarish(A)) && isVarish(B);
        return ta + (needDot ? '\\cdot ' : tight ? '' : '\\,') + tb;
      }
      case 'div': return (expDepth ? '\\frac{' : '\\dfrac{') + tex(unwrap(n.a)) + '}{' + tex(unwrap(n.b)) + '}';
      case 'pow': {
        const A = unwrap(n.a);
        if (A.k === 'fn' && A.f !== 'sqrt' && A.f !== 'abs') {
          const arg = simpleArg(A.a) ? ' ' + tex(A.a) : wrap(tex(unwrap(A.a)));
          return '\\' + fname(A.f) + sup(n.b) + arg;
        }
        const base = prec(A) <= 4 ? wrap(tex(A)) : tex(A);
        return base + sup(n.b);
      }
      case 'fn': {
        const a = unwrap(n.a);
        if (n.f === 'sqrt') return '\\sqrt{' + tex(a) + '}';
        if (n.f === 'abs') return '\\left|' + tex(a) + '\\right|';
        if (n.f === 'exp') return 'e' + sup(a);
        return '\\' + fname(n.f) + (simpleArg(a) ? ' ' + tex(a) : wrap(tex(a)));
      }
    }
    return '';
  }
  function fname(f) { return f === 'log' ? 'lg' : f === 'lg' ? 'operatorname{lg}' : f; }

  /* ---------- Rättning ---------- */
  function afterEq(s) {
    const str = String(s);
    const i = str.lastIndexOf('=');
    return i >= 0 ? str.slice(i + 1) : str;
  }
  function close(a, b, tol = 1e-6) {
    if (!isFinite(a) || !isFinite(b)) return false;
    return Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  }
  // Fasta, "ojämna" provpunkter så att rättningen blir samma varje gång.
  const FRACS = [0.137, 0.291, 0.418, 0.553, 0.682, 0.807, 0.934, 0.061];
  const AVALS = [0.73, 1.37, -0.61, 2.19, -1.47, 0.29, 1.81, -2.3];

  function samples(field) {
    const [lo, hi] = field.d || [-2, 2];
    const vs = field.vars || ['x'];
    return FRACS.map((f, i) => {
      const env = {};
      vs.forEach((v, j) => { env[v] = j === 0 ? lo + (hi - lo) * f : AVALS[(i + j * 3) % AVALS.length]; });
      return env;
    });
  }

  function numberValue(src) {
    const t = parse(afterEq(src));
    const vs = [...vars(t)];
    if (vs.length) fail('Svaret ska vara ett tal, men innehåller ' + vs.join(', ') + '.');
    return { tree: t, value: evaluate(t, {}) };
  }

  // Semikolon skiljer alltid. Komma skiljer om det inte står mellan två siffror (då är det decimalkomma).
  function splitList(src) {
    const s = normalize(afterEq(src));
    const parts = [];
    let cur = '';
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      const dec = c === ',' && /\d/.test(s[i - 1] || '') && /\d/.test(s[i + 1] || '');
      if (c === ';' || (c === ',' && !dec)) { parts.push(cur); cur = ''; } else cur += c;
    }
    parts.push(cur);
    return parts.map((x) => x.trim()).filter(Boolean);
  }

  /* Returnerar { ok: true|false|'near', msg, tex, tag } */
  function check(field, input) {
    const raw = String(input ?? '').trim();
    if (field.t === 'choice') {
      if (input === '' || input == null) return { ok: null };
      return Number(input) === field.v ? { ok: true } : { ok: false, msg: 'Inte riktigt.' };
    }
    if (!raw) return { ok: null };
    try {
      if (field.t === 'num') {
        const s = numberValue(raw);
        const want = evaluate(parse(field.v), {});
        const t = tex(s.tree);
        if (close(s.value, want)) return { ok: true, tex: t };
        const hasDec = /\d[.,]\d/.test(raw);
        if (Math.abs(s.value - want) <= 0.006 * Math.max(1, Math.abs(want))) {
          if (field.exact && hasDec) return { ok: 'near', tex: t, msg: 'Rätt värde, men uppgiften vill ha ett exakt svar.' };
          return { ok: true, tex: t };
        }
        if (close(s.value, -want)) return { ok: false, tex: t, msg: 'Fel tecken.', tag: 'sign' };
        return { ok: false, tex: t, msg: 'Stämmer inte.' };
      }
      if (field.t === 'list') {
        const items = splitList(raw);
        const want = field.v.map((v) => evaluate(parse(v), {}));
        const got = items.map((s) => numberValue(s).value);
        const used = new Set();
        let hits = 0;
        got.forEach((g) => {
          const j = want.findIndex((w, k) => !used.has(k) && close(g, w, 1e-5));
          if (j >= 0) { used.add(j); hits++; }
        });
        const extra = got.length - hits;
        const t = items.map((s) => { try { return tex(parse(s)); } catch (e) { return '?'; } }).join(';\\ ');
        if (hits === want.length && !extra) return { ok: true, tex: t };
        let msg = hits + ' av ' + want.length + ' lösningar stämmer.';
        if (extra) msg += ' ' + extra + (extra === 1 ? ' värde stämmer inte.' : ' värden stämmer inte.');
        return { ok: hits >= 2 ? 'near' : false, tex: t, msg };
      }
      // expr och anti
      const tree = parse(afterEq(raw));
      const allowed = new Set(field.vars || ['x']);
      const bad = [...vars(tree)].filter((v) => !allowed.has(v));
      if (bad.length) fail('Okänd variabel: ' + bad.join(', ') + '. Använd ' + [...allowed].join(' och ') + '.');
      const want = parse(field.v);
      const t = tex(tree);
      let n = 0, good = 0, ratios = [];
      for (const env of samples(field)) {
        let w = evaluate(want, env);
        let g;
        if (field.t === 'anti') {
          const h = 1e-4, x = env.x;
          g = (evaluate(tree, { ...env, x: x + h }) - evaluate(tree, { ...env, x: x - h })) / (2 * h);
        } else g = evaluate(tree, env);
        if (!isFinite(w)) continue;
        n++;
        if (close(g, w, field.t === 'anti' ? 1e-4 : 1e-6)) good++;
        else if (isFinite(g) && Math.abs(w) > 1e-6) ratios.push(g / w);
      }
      if (n < 3) return { ok: null, msg: 'Kunde inte rätta det här.' };
      if (good === n) return { ok: true, tex: t };
      if (field.t === 'expr' && ratios.length === n) {
        const r = ratios[0];
        if (ratios.every((x) => Math.abs(x - r) < 1e-6 * Math.max(1, Math.abs(r)))) {
          if (Math.abs(r + 1) < 1e-6) return { ok: false, tex: t, msg: 'Nästan! Fel tecken.', tag: 'sign' };
          const big = Math.abs(r) >= 1;
          const k = fmt(big ? Math.abs(r) : 1 / Math.abs(r), 4);
          const sign = r < 0 ? ' och har fel tecken' : '';
          return { ok: false, tex: t, msg: 'Nästan! Ditt svar är ' + k + ' gånger för ' + (big ? 'stort' : 'litet') + sign + '. Har du glömt en inre derivata eller en faktor?', tag: 'inner' };
        }
      }
      return { ok: false, tex: t, msg: 'Stämmer inte.' };
    } catch (e) {
      if (e instanceof MathErr) return { ok: null, err: e.message };
      throw e;
    }
  }

  function preview(field, input) {
    const raw = String(input ?? '').trim();
    if (!raw || field.t === 'choice') return { tex: '' };
    try {
      if (field.t === 'list') return { tex: splitList(raw).map((s) => tex(parse(s))).join(';\\ ') };
      return { tex: tex(parse(afterEq(raw))) };
    } catch (e) {
      if (e instanceof MathErr) return { err: e.message };
      throw e;
    }
  }

  function fmt(v, digits = 10) {
    if (!isFinite(v)) return isNaN(v) ? 'Ej definierat' : (v > 0 ? '∞' : '−∞');
    if (Math.abs(v) < 1e-12) v = 0;
    let s = String(+v.toPrecision(digits));
    if (s.includes('e')) {
      const [m, e] = s.split('e');
      return m.replace('.', ',') + ' · 10^' + Number(e);
    }
    return s.replace('.', ',').replace('-', '−');
  }

  /* Räknare: ett uttryck utan variabler (Ans tillåtet) */
  function calc(src, ans) {
    const a = String(ans ?? 0).replace(/e([+-]\d+)$/, '*10^($1)');
    const t = parse(String(src).replace(/ans/gi, '(' + a + ')'));
    const vs = [...vars(t)];
    if (vs.length) fail('Räknaren kan inte räkna med ' + vs.join(', ') + '.');
    return evaluate(t, {});
  }

  return { parse, evaluate, tex, check, preview, fmt, calc, MathErr };
})();
