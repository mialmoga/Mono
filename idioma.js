// El idioma. El juego está escrito en español y así se queda por dentro: en inglés, las frases se cambian justo al mostrarse (ingles.js).
// Quien llega nuevo lo ve en el idioma de su teléfono; quien ya jugaba sigue en español. Se cambia en el engrane.
window.Idioma = (() => {
  const CLAVE = 'mono-idioma'; let cual = null, probando = null;
  try { probando = /[?&]lang=(en|es)\b/.exec(location.search)?.[1]; } catch {}
  try { cual = probando || localStorage.getItem(CLAVE); if (cual !== 'es' && cual !== 'en') cual = localStorage.getItem('mono-tienda') ? 'es' : null; } catch {}
  if (!cual) cual = /^es\b/i.test(navigator.language || 'es') ? 'es' : 'en';
  try { localStorage.setItem(CLAVE, cual); } catch {}
  const en = cual === 'en', faltan = new Set();
  function cambiar(a = en ? 'es' : 'en') { try { localStorage.setItem(CLAVE, a); if (typeof Juego !== 'undefined') Juego.guardar(); } catch {} const u = new URL(location.href); u.searchParams.delete('lang'); if (u.href !== location.href) location.replace(u); else location.reload(); }
  // el letrero siempre va en el otro idioma, para que lo entienda quien lo busca
  const boton = () => { const b = document.createElement('button'); b.textContent = en ? 'Español' : 'English'; b.lang = en ? 'es' : 'en'; b.onclick = () => cambiar(); return b; };
  document.addEventListener('DOMContentLoaded', () => { const f = document.getElementById('foto'); if (f) f.before(Object.assign(boton(), { id: 'idioma' })); });
  if (!en) return { cual, en, t: s => s, cambiar, boton, mirar() {}, faltan };

  // --- El diccionario ---
  const D = new Map(), BAJO = new Map(), PLAN = [], HECHAS = new Set(['Español']), MEMO = new Map(), HUECO = /␣|\{[a-z]\}/g;
  for (const r of window.INGLES.split('\n')) {
    const k = r.indexOf(' ⇒ '); if (k < 0) continue; const a = r.slice(0, k), b = r.slice(k + 3);
    if (!a.match(HUECO)) { D.set(a, b); const m = a.toLowerCase(); if (!BAJO.has(m)) BAJO.set(m, b); HECHAS.add(b); continue; }
    const orden = a.match(HUECO), trozos = a.split(HUECO); PLAN.push({ trozos, orden, b, largo: trozos.join('').replace(/[^\p{L}]/gu, '').length, peso: trozos.join('').length - orden.length * 0.1, seña: trozos.reduce((x, y) => y.length > x.length ? y : x, ''), re: null });
  }
  window.INGLES = null; PLAN.sort((a, b) => b.peso - a.peso);
  const fijo = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), letras = s => /\p{L}{2}/u.test(s), nombre = s => /^\p{Lu}[\p{Ll}\d'’-]+( \p{Lu}[\p{Ll}\d'’-]*)?$|^\p{Lu}{2,7}$/u.test(s) || !letras(s);
  const pulir = s => s.replace(/(?<![\d.,])1 (coin|day|win|step|point|coupon|duck|hour|month|year|second|minute|fault|shot|sticker|throw|game|practice)(?:e)?s\b/g, '1 $1').replace(/\b([Aa]) (?=[aeioAEIO](?!ne\b))/g, '$1n ');
  const forma = (s, r) => s === s.toUpperCase() && s !== s.toLowerCase() && s.length > 2 ? r.toUpperCase() : s === s.toLowerCase() ? /^I\b|^[A-Z]\w*[A-Z]/.test(r) ? r : r[0].toLowerCase() + r.slice(1) : r[0].toUpperCase() + r.slice(1);

  const aMedias = new Set(); // las que salieron traducidas nada más en parte
  function hueco(h, n) { const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(h); if (!m[2] || !letras(m[2])) return [h, true]; const r = busca(m[2], n + 1); return r === null ? [h, nombre(m[2])] : [m[1] + r + m[3], !aMedias.delete(r)]; }
  function llenar(p, m, n) {
    const v = [], quien = {}; let bien = 0; for (let i = 0; i < p.orden.length; i++) { const [x, ok] = hueco(m[i + 1], n); v.push(x); if (ok) bien++; quien[p.orden[i]] ??= x; }
    let i = 0; return [pulir(p.b.replace(/␣|\{(\w)\}/g, (q, k) => q === '␣' ? v[i++] : /\d/.test(k) ? v[k - 1] : quien[q] ?? q)), bien === v.length];
  }
  function busca(s, n = 0) { // null si no la conoce
    if (D.has(s)) return D.get(s); if (HECHAS.has(s) || !letras(s)) return s;
    const b = BAJO.get(s.toLowerCase()); if (b) return forma(s, b); if (n > 5) return null;
    let flojo = null, igual = null; const molde = fuerte => { for (const p of PLAN) {
      if (p.largo >= 4 !== fuerte || !s.includes(p.seña) || p.trozos[0] && !s.startsWith(p.trozos[0]) || !s.endsWith(p.trozos.at(-1))) continue;
      const m = (p.re ??= new RegExp('^' + p.trozos.map(fijo).join('([\\s\\S]*?)') + '$', 'u')).exec(s); if (!m) continue;
      const [r, bien] = llenar(p, m, n); if (bien) { aMedias.delete(r); return r; } if (fuerte) flojo ??= r;
    } return null; };
    let q_ = molde(true); if (q_ !== null) return q_;
    for (const er of [/^([«"“(\[★✓•·+\-—–✕×\s\p{Extended_Pictographic}\uFE0F]+)?([\s\S]*?)([»"”)\]\s]*)$/u, /^()([\s\S]*?)([.:]+)$/]) { // lo que va entre comillas, con un dibujito adelante o con punto al final
      const c = er.exec(s); if (c && (c[1] || c[3]) && c[2] && letras(c[2]) && c[3].includes(')') === !!c[1]?.includes('(')) { const r = busca(c[2], n + 1); if (r !== null && !aMedias.delete(r)) return (c[1] || '').replace('«', '“') + r + c[3].replace('»', '”'); }
    }
    for (const corte of [/(\n+)/, /( · )/, /((?<=[.!?…»)])\s+)/, /(: )/, /(, )/, /( y )/, /( )/]) {
      const l = s.split(corte); if (corte.source === '( )' && (q_ = molde(false)) !== null) return q_; if (l.length < 3) continue; if (corte.source === '( )' && (l.length > 7 || n > 3)) continue;
      const q = l.map((x, i) => i % 2 ? [x === ' y ' ? ' and ' : x, 1] : hueco(x, n)); if (q.every(x => x[1])) { const r = q.map(x => x[0]).join(''); if (r !== s) return r; igual = s; continue; } if (corte.source !== '( )' && corte.source !== '( y )' && q.some((x, i) => !(i % 2) && x[1] && letras(x[0]) && x[0] !== l[i])) flojo ??= q.map(x => x[0]).join('');
    }
    const e = /^[¡¿]([^¡¿]*?)([!?]+)$/.exec(s), q = e && busca(e[1], n + 1); if (q && q !== e[1] && !aMedias.delete(q)) return q + e[2];
    if (flojo !== null) aMedias.add(flojo); return flojo ?? igual;
  }
  function t(s) {
    if (typeof s !== 'string') return s; if (s.length < 2 || !letras(s)) return s; const y = MEMO.get(s); if (y !== undefined) return y;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), c = m[2].replace(/\s+/g, ' '); aMedias.clear(); let r = busca(c); if (r !== null && aMedias.has(r)) faltan.add(c); if (r === null) { if (!nombre(c)) faltan.add(c); r = s; } else r = m[1] + r + m[3];
    if (MEMO.size > 4000) MEMO.clear(); MEMO.set(s, r); if (r !== s) { MEMO.set(r, r); } return r;
  }

  // --- La página ---
  const SABE = new WeakMap(), original = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'), NO = /^(SCRIPT|STYLE|TEXTAREA|CANVAS)$/, PONE = ['aria-label', 'placeholder', 'title', 'data-dice'];
  const solo = n => { const h = n.firstChild; return h && h.nodeType === 3 && !h.nextSibling ? h : null; };
  // por dentro sigue contestando en español: así lo que el juego compara no se entera
  Object.defineProperty(Node.prototype, 'textContent', { configurable: true, enumerable: original.enumerable,
    get() { if (this.nodeType === 1) { const h = solo(this), q = h && SABE.get(h); if (q && q.en === h.data) return q.es; } return original.get.call(this); },
    set(v) {
      if (this.nodeType !== 1 || v == null || NO.test(this.nodeName)) return original.set.call(this, v); const s = String(v), h = solo(this), q = h && SABE.get(h); if (q && q.es === s && q.en === h.data) return;
      const r = t(s); original.set.call(this, r); if (r !== s && this.firstChild) SABE.set(this.firstChild, { es: s, en: r });
    } });
  const renglon = n => { const q = SABE.get(n); if (q && q.en === n.data || !n.parentNode || NO.test(n.parentNode.nodeName)) return; const s = n.data, r = t(s); if (r !== s) { SABE.set(n, { es: s, en: r }); n.data = r; } };
  const letreros = e => { for (const a of PONE) { const v = e.getAttribute(a); if (v) { const r = t(v); if (r !== v) e.setAttribute(a, r); } } };
  function pasar(n) {
    if (n.nodeType === 3) return renglon(n); if (n.nodeType !== 1 && n.nodeType !== 9 && n.nodeType !== 11 || NO.test(n.nodeName)) return; if (n.nodeType === 1) letreros(n);
    const d = n.ownerDocument || n, w = d.createTreeWalker(n, 5); let x; while (x = w.nextNode()) x.nodeType === 3 ? renglon(x) : letreros(x);
  }
  const ojo = new MutationObserver(l => { for (const r of l) { if (r.type === 'childList') r.addedNodes.forEach(pasar); else if (r.type === 'characterData') renglon(r.target); else { const v = r.target.getAttribute(r.attributeName), x = v && t(v); if (v && x !== v) r.target.setAttribute(r.attributeName, x); } } });
  const mirar = n => { pasar(n); ojo.observe(n, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: PONE }); };
  mirar(document); document.documentElement.lang = 'en';
  const sombra = Element.prototype.attachShadow; Element.prototype.attachShadow = function (o) { const s = sombra.call(this, o); mirar(s); return s; };

  // --- Lo que se dibuja, lo que se comparte y las fechas ---
  const G = CanvasRenderingContext2D.prototype; for (const f of ['fillText', 'strokeText', 'measureText']) { const a = G[f]; G[f] = function (s, ...x) { return a.call(this, t(String(s)), ...x); }; }
  if (navigator.share) { const a = navigator.share.bind(navigator); try { navigator.share = o => a({ ...o, ...(o?.text ? { text: t(o.text) } : {}), ...(o?.title ? { title: t(o.title) } : {}) }); } catch {} }
  for (const [T, l] of [[Date, ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString']], [Number, ['toLocaleString']]]) for (const f of l) { const a = T.prototype[f]; T.prototype[f] = function (q, ...x) { return a.call(this, q === undefined || q === 'es-MX' ? 'en-US' : q, ...x); }; }
  return { cual, en, t, cambiar, boton, mirar, faltan };
})();
