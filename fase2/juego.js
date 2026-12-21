// Reglas: necesidades, tiempo, muerte y autoguardado. Sin nada de 3D.
const Juego = (() => {
  const CLAVE = 'tama-v1';
  const FASES = [[72, 'adulto'], [24, 'joven'], [0, 'bebé']]; // horas de edad
  const tope = v => Math.max(0, Math.min(100, v));
  let s = null, factor = 1;

  const gusto = bits => 0.8 + ((s.semilla >>> bits) % 41) / 100; // 0.8 a 1.2
  const fase = () => FASES.find(f => s.edad >= f[0])[1];
  const cuidado = () => s.cuidadoT ? s.cuidadoSum / s.cuidadoT : 100;

  function huevo() {
    s = { v: 1, semilla: crypto.getRandomValues(new Uint32Array(1))[0], tipo: null, modo: 'eterno', nacida: false,
      edad: 0, n: { comida: 80, energia: 90, animo: 80, limpieza: 100 }, cuidadoSum: 0, cuidadoT: 0,
      entrenos: 0, sobrecomidas: 0, criticoT: 0, forma: null, muerta: false, durmiendo: false, visto: Date.now() };
  }

  function paso(h) { // h = horas de juego, máximo 0.25
    const n = s.n;
    n.comida = tope(n.comida - 6 * gusto(0) * h * (s.durmiendo ? 0.5 : 1));
    n.energia = tope(n.energia + (s.durmiendo ? 30 : -4 * gusto(8)) * h);
    n.animo = tope(n.animo - (s.durmiendo ? 1 : 5) * h);
    n.limpieza = tope(n.limpieza - 3 * h);
    if (s.durmiendo && n.energia >= 100) s.durmiendo = false;
    s.edad += h;
    s.cuidadoSum += (n.comida + n.energia + n.animo + n.limpieza) / 4 * h;
    s.cuidadoT += h;
    const critico = n.comida === 0 || Object.values(n).filter(v => v === 0).length >= 2;
    s.criticoT = critico ? s.criticoT + h : 0;
    if (s.modo === 'sobreviviente' && s.criticoT >= 48) { s.muerta = true; s.durmiendo = false; }
    if (!s.forma && s.edad >= 72)
      s.forma = EVOLUCIONES.find(e => e.si(s, cuidado())).id;
  }

  // Avanza según el reloj: también cubre el tiempo con la app cerrada
  function avanzar() {
    const ahora = Date.now(), seg = Math.max(0, (ahora - s.visto) / 1000);
    s.visto = ahora;
    if (!s.nacida) return;
    let h = Math.min(seg < 5 ? seg * factor / 3600 : seg / 3600, 720);
    for (; h > 0 && !s.muerta; h -= 0.25) paso(Math.min(h, 0.25));
  }

  const acciones = {
    comer() { if (s.n.comida > 85) s.sobrecomidas++; s.n.comida = tope(s.n.comida + 25); },
    jugar() { if (s.n.energia < 8) return 'Está muy cansado para jugar.'; s.n.animo = tope(s.n.animo + 20); s.n.energia -= 8; },
    banar() { s.n.limpieza = 100; },
    entrenar() {
      if (s.n.energia < 15) return 'Necesita dormir antes de entrenar.';
      s.n.energia -= 15; s.n.comida = tope(s.n.comida - 8); s.n.animo = tope(s.n.animo - 3); s.entrenos++;
    },
    dormir() { s.durmiendo = !s.durmiendo; }
  };

  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(s)); } catch {} }
  function cargar() {
    try { const d = JSON.parse(localStorage.getItem(CLAVE)); if (d?.v === 1) s = d; } catch {}
    if (!s) huevo();
  }

  return {
    get s() { return s; }, set factor(f) { avanzar(); factor = f; },
    fase, cuidado, huevo, avanzar, guardar, cargar,
    hacer(a) {
      if (a !== 'dormir' && s.durmiendo) return 'Shh, está durmiendo.';
      const aviso = acciones[a](); guardar(); return aviso;
    }
  };
})();
