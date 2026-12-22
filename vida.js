// Popós en el suelo, enfermedad, carácter y hora del día
var NOMBRE_PERSO = { dormilon: 'Dormilón', tragon: 'Tragón', jugueton: 'Juguetón', tranquilo: 'Tranquilo' };
const popos = [0, 1, 2, 3].map(i => {
  const g = bocado('popo'); g.position.set([-1.35, 1.35, -0.85, 0.85][i], 0.22, [0.6, 0.4, 1.1, 1.2][i]); g.visible = false; escena.add(g); return g;
});
const verde = new THREE.Color('#8fc95a');
function cuadroVida() {
  const s = Juego.s, enCasa = !pelea && !partida && !lluvia && s.nacida && !s.muerta;
  popos.forEach((p, i) => p.visible = enCasa && i < (s.popos || 0));
  if (!enCasa || !c) return;
  c.grupo.traverse(o => {
    const m = o.material;
    if (!m?.isMeshToonMaterial) return;
    m.userData.base ??= m.color.clone();
    m.color.copy(m.userData.base); if (s.enfermo) m.color.lerp(verde, 0.5);
  });
  if (s.enfermo) { c.grupo.position.x += Math.sin(t * 30) * 0.015; c.ojos.forEach(o => o.scale.y = Math.min(o.scale.y, 0.55)); for (const k in c.boca) c.boca[k].visible = k === 'sad'; }
}
function pintarHora() {
  const h = new Date().getHours();
  $('lcd').dataset.hora = h >= 20 || h < 6 ? 'noche' : h >= 18 || h < 8 ? 'tarde' : 'dia';
}
pintarHora(); setInterval(pintarHora, 60000); lcd();
