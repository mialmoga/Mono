// EVOLUCIONES. Se revisan en orden al volverse adulto; la última siempre aplica.
// si(estado, cuidado 0-100) decide. vestir(grupo, m) decora: m = {alto, ancho, poner(geo, color, x, y, z)}
const EVOLUCIONES = [
  { id: 'salvaje', nombre: 'Salvaje', si: (s, c) => c < 35,
    vestir(g, m) {
      g.traverse(o => { const c = o.material; if (c?.isMeshToonMaterial && c.color.getHex() !== 0xffffff) c.color.multiplyScalar(0.55); });
      for (let i = -2; i <= 2; i++)
        m.poner(new THREE.ConeGeometry(0.13, 0.5, 8), '#3b2347', i * 0.22, m.alto - Math.abs(i) * 0.1, -0.2).rotation.z = -i * 0.3;
    } },
  { id: 'atleta', nombre: 'Atleta', si: s => s.entrenos >= 12,
    vestir(g, m) {
      g.scale.x *= 1.12;
      m.poner(new THREE.TorusGeometry(m.ancho * 0.4, 0.07, 10, 32), '#ff4d5e', 0, m.alto * 0.82, 0).rotation.x = 1.45;
    } },
  { id: 'glotona', nombre: 'Glotona', si: s => s.sobrecomidas >= 5,
    vestir(g) { g.scale.x *= 1.3; g.scale.z *= 1.3; } },
  { id: 'radiante', nombre: 'Radiante', si: (s, c) => c >= 65,
    vestir(g, m) {
      m.poner(new THREE.TorusGeometry(0.35, 0.05, 10, 32), '#ffd93d', 0, m.alto + 0.22, 0).rotation.x = 1.4;
      for (const [x, y] of [[-0.95, 0.5], [0.95, 0.75], [-0.8, 0.95]])
        m.poner(new THREE.OctahedronGeometry(0.1), '#fff27a', x * m.ancho * 0.6, y * m.alto, 0.2);
    } },
  { id: 'acrobata', nombre: 'Acróbata', si: () => false,
    vestir(g, m) {
      m.poner(new THREE.TorusGeometry(m.ancho * 0.45, 0.06, 6, 20), '#35c4ff', 0, m.alto * 0.45, 0).rotation.x = 1.57;
      for (const x of [-1, 1]) m.poner(new THREE.IcosahedronGeometry(0.12, 0), '#ff8a3d', x * m.ancho * 0.55, m.alto * 1.05, 0);
    } },
  { id: 'comun', nombre: 'Común', si: () => true, vestir() {} }
];
