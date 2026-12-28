// Popós en el suelo, enfermedad, carácter y hora del día
var NOMBRE_PERSO = { dormilon: 'Dormilón', tragon: 'Tragón', jugueton: 'Juguetón', tranquilo: 'Tranquilo' };
const popos = [0, 1, 2, 3].map(i => {
  const g = bocado('popo'); g.position.set([-1.35, 1.35, -0.85, 0.85][i], 0.22, [0.6, 0.4, 1.1, 1.2][i]); g.visible = false; escena.add(g); return g;
});
const verde = new THREE.Color('#8fc95a');
// Almas ganadas en peleas a muerte: giran alrededor de su dueño
const orbes = Array.from({ length: 5 }, () => { const o = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), new THREE.MeshBasicMaterial()); o.visible = false; escena.add(o); return o; });
function cuadroVida() {
  const s = Juego.s, enCasa = !ocupado() && s.nacida && !s.muerta;
  orbes.forEach((o, i) => {
    o.visible = enCasa && !!c && i < (s.almas?.length || 0);
    if (!o.visible) return;
    const a = t * 1.4 + i * 6.283 / s.almas.length;
    o.material.color.set(s.almas[i]); o.position.set(c.grupo.position.x + Math.cos(a) * 1.15, 0.9 + Math.sin(t * 2 + i) * 0.2, Math.sin(a) * 0.8); o.rotation.y = t * 3;
  });
  popos.forEach((p, i) => p.visible = enCasa && i < (s.popos || 0));
  if (!enCasa || !c) return;
  c.grupo.traverse(o => {
    const m = o.material;
    if (o.userData.piel) { const u = m.uniforms?.uColor; if (u) { m.userData.base ??= u.value.clone(); u.value.copy(m.userData.base); if (s.enfermo) u.value.lerp(verde, 0.5); } return; } // la gelatina también se pone verde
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
