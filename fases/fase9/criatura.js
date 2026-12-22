// Generador: la misma semilla produce la misma criatura (mientras no cambies los tipos).
const Criaturas = (() => {
  const tipos = [];

  function azar(semilla) { // mulberry32
    let a = semilla >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const tonos = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]), 3, 1);
  tonos.minFilter = tonos.magFilter = THREE.NearestFilter;
  tonos.needsUpdate = true;

  const tinta = new THREE.MeshBasicMaterial({ color: '#2a1b2e', side: THREE.BackSide });
  tinta.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>',
      'vec3 transformed = position + normal * 0.028;');
  };

  const toon = color => new THREE.MeshToonMaterial({ color, gradientMap: tonos });

  // Malla toon con contorno. La geometría ya viene escalada para que el borde sea parejo.
  function pieza(grupo, geo, color, pos, rot, contorno = true) {
    const m = new THREE.Mesh(geo, toon(color));
    m.position.set(...pos);
    if (rot) m.rotation.set(...rot);
    if (contorno) m.add(new THREE.Mesh(geo, tinta));
    grupo.add(m);
    return m;
  }
  const esfera = esc => new THREE.SphereGeometry(1, 24, 18).scale(...esc);

  function crear(semilla, tipoId) {
    const r = azar(semilla), grupo = new THREE.Group(), ojos = [];
    const al = (a, b) => a + r() * (b - a);
    const uno = l => l[Math.floor(r() * l.length)];
    const sorteo = uno(tipos), tipo = tipos.find(x => x.id === tipoId) || sorteo;
    const h = r(), color = (dh, s, l) => '#' + new THREE.Color().setHSL((h + dh) % 1, s, l).getHexString();
    const col = { piel: color(0, 0.7, 0.66), panza: color(0.06, 0.8, 0.86), acento: color(uno([0.1, 0.5, 0.85]), 0.75, 0.57) };

    const k = {
      al, uno, col,
      bola: (c, pos, esc, borde) => pieza(grupo, esfera(esc), c, pos, null, borde),
      cono: (c, pos, radio, alto, rot) => pieza(grupo, new THREE.ConeGeometry(radio, alto, 20), c, pos, rot),
      ojos(y, z, sep, t) {
        for (const s of [-1, 1]) {
          const o = new THREE.Group();
          o.position.set(s * sep, y, z);
          pieza(o, esfera([t, t * 1.2, t * 0.6]), '#ffffff', [0, 0, 0]);
          pieza(o, esfera([t * 0.6, t * 0.75, t * 0.3]), '#2a1b2e', [0, 0, t * 0.52], null, false);
          o.add(new THREE.Mesh(esfera([t * 0.18, t * 0.18, t * 0.1]), new THREE.MeshBasicMaterial({ color: '#fff' })));
          o.children[o.children.length - 1].position.set(t * 0.22, t * 0.3, t * 0.83);
          grupo.add(o);
          ojos.push(o);
        }
      }
    };
    tipo.armar(k);

    const silaba = () => uno(['mo', 'pi', 'ku', 'za', 'lu', 'ne', 'bo', 'ti', 'ra', 'chi']);
    const nombre = silaba() + silaba() + (r() < 0.3 ? silaba() : '');
    return { grupo, ojos, semilla, tipo: tipo.nombre, tipoId: tipo.id, col, nombre: nombre[0].toUpperCase() + nombre.slice(1) };
  }

  function huevo(col) {
    const g = new THREE.Group();
    const geo = new THREE.SphereGeometry(0.65, 32, 24);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { // angosto arriba, alto
      const y = p.getY(i), f = 1 - 0.18 * (y / 0.65);
      p.setXYZ(i, p.getX(i) * f, y * 1.3, p.getZ(i) * f);
    }
    geo.computeVertexNormals();
    pieza(g, geo, '#fff3d6', [0, 0.84, 0]);
    for (const [x, y, z, t] of [[-0.25, 1.15, 0.45, 0.13], [0.3, 0.75, 0.53, 0.18], [-0.35, 0.45, 0.45, 0.1], [0.1, 1.45, 0.3, 0.08]])
      pieza(g, esfera([t, t, t * 0.45]), col.piel, [x, y, z], null, false);
    return g;
  }

  return { tipo: t => tipos.push(t), crear, huevo, toon };
})();
