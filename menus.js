// Los menús con cara de consola: cada botón es un cuadrito con su dibujo en pixeles, por grupos.
// Los botones son los de siempre (mismo id, mismo onclick); aquí solo se acomodan y se visten.
(() => {
  const D = { // 12 x 12, un # por pixel
    pueblobtn: '.....##.....|.....##.....|...######...|.##########.|############|.#..#..#..#.|.#..#..#..#.|.#..#..#..#.|.##########.|############|############',
    explorar: '..########..|.#.######.#.|##.######.##|##.######.##|############|#....##....#|#####..#####|##.######.##|##.######.##|############',
    laberinto: '############|#..........#|#.########.#|#.#......#.#|#.#.####.#.#|#.#.#..#.#.#|#.#.#.##.#.#|#.#.#....#.#|#.#.######.#|#.#........#|#.##########',
    aviones: '.....##.....|....####....|....####....|....####....|.##########.|############|############|....####....|....####....|..########..|..###..###..',
    pinturabtn: '.....##.....|....####....|...######...|.#.######.#.|##.######.##|##########.#|############|.##########.|..########..|...##.###...|...#...##...|.......#....',
    patosbtn: '......####..|.....######.|.....##.####|.....######.|.....####...|#...######..|##.########.|############|.##########.|..########..|....#..#....|...##.##....',
    surfbtn: '.....##.....|.....##.....|....####....|....####....|.#..####..#.|.##.####.##.|############|##.######.##|...##..##...|............|.##..##..##.|#..##..##..#',
    escondidasbtn: '............|..##....##..|.#..#..#..#.|.#.##..##.#.|.#.##..##.#.|..##....##..|############|############|.##########.|.##########.|..########..|..########..',
    carreras: '...######...|.##......##.|.#........#.|#....##....#|#...####...#|############|#####..#####|#...####...#|#....##....#|.#...##...#.|.##..##..##.|...######...',
    lluviaya: '.#........#.|.#....##..#.|.....##.....|..###.####..|.##########.|.##.#######.|.##.#######.|.###.######.|.##########.|..########..|...##..##...',
    mentebtn: '...######...|..#......#..|.#..##....#.|.#.##.....#.|.#.#......#.|.#........#.|..#......#..|...#....#...|...######...|............|...######...|....####....',
    naval: '.....#......|.....###....|.....####...|.....#......|..#..#..#...|..########..|############|.##.##.##.#.|.##########.|..########..|............|##.##.##.##.',
    loteria: '.##########.|.#..#..#..#.|.#..#..#..#.|.##########.|.#..####..#.|.#..####..#.|.##########.|.####..#..#.|.####..#..#.|.##########.',
    cartas: '.########...|.#......###.|.#.#..#.#.#.|.#.####.#.#.|.#.####.#.#.|.#..##..#.#.|.#......#.#.|.########.#.|...#......#.|...########.',
    abrirjuegos: '.#.#....#.#.|.###....###.|#####..#####|#.#.#..#.#.#|#####..#####|##.##..##.##|#####..#####|#####..#####|.###....###.|.#.#....#.#.',
    vilano: '..#..#..#...|...#.#.#....|.##.###.##..|...#####....|.##.###.##..|...#.#.#....|..#..#..#...|.....#......|.....#..##..|.....#.###..|.....###....|.....#......',
    otrotel: '######......|#....#..#...|#....#...#..|#....#.#..#.|#....#..#.#.|#....#..#.#.|#....#.#..#.|#....#...#..|#....#..#...|######......|##..##......|######......',
    arcade: '....###.....|...#####....|...#####....|...#####....|....###.....|.....#......|.....#......|.....#...##.|.##########.|############|#..........#|############',
    pelear: '#..........#|##........##|.##......##.|..##....##..|...##..##...|....####....|.....##.....|.#..####..#.|..###..###..|..##....##..|.#.#....#.#.|#..........#',
    retotar: '.########...|.#......#...|.#..##..#...|.#..##..#.#.|.#..##..#.##|.#......####|.#..##..#.##|.#......#.#.|.########...',
    retoabrir: '.....##.....|...##..##...|.##......##.|#.########.#|#.#......#.#|#.#.####.#.#|##........##|#.##....##.#|#...####...#|#..........#|############',
    otro: '....####....|...#....#...|..#......#..|..#..##..#..|.#...##...#.|.#........#.|.#.##.....#.|.#.##..##.#.|.#.....##.#.|..#......#..|...#....#...|....####....',
    criar: '.##.##......|#######.....|#######.....|.#####......|..###.##.##.|...#.#######|.....#######|......#####.|.......###..|........#...',
    vercaja: '############|#....##....#|############|.#........#.|.#..####..#.|.#........#.|.#........#.|.#........#.|.##########.',
    encajar: '.....##.....|.....##.....|.....##.....|...#.##.#...|....####....|#....##....#|#..........#|##........##|.#........#.|.#........#.|.##########.',
    vercosas: '....####....|...#....#...|..########..|.#........#.|.#.######.#.|.#........#.|##.######.##|##.#....#.##|##.#.##.#.##|.#.######.#.|.##########.',
    vertienda: '############|#.##.##.##.#|#.##.##.##.#|############|.#........#.|.#.###.##.#.|.#.###.##.#.|.#.###....#.|.#.###....#.|.##########.',
    veralbum: '############|#....##....#|#.##.##.##.#|#.##.##.##.#|#....##....#|#.##.##.##.#|#.##.##.##.#|#....##....#|############|.....##.....',
    verdiario: '.########...|.#......#...|##.####.#.##|.#......###.|##.###.###..|.#....###...|##.#.###....|.#..##..#...|##.#....#...|.########...',
    respaldo: '###########.|#.#....#..##|#.#..#.#...#|#.#....#...#|#.######...#|#..........#|#.########.#|#.#......#.#|#.#.####.#.#|#.#......#.#|############',
    importar: '.....##.....|.....##.....|.....##.....|..########..|...######...|....####....|.....##.....|#..........#|#..........#|############',
    exportar: '.....##.....|....####....|...######...|..########..|.....##.....|.....##.....|.....##.....|#..........#|#..........#|############',
    jefe: '#..........#|##........##|.##.####.##.|..########..|.##########.|.#..####..#.|.#.#.##.#.#.|.##########.|.##########.|.#.#.##.#.#.|.##########.|..##....##..',
    trueque: '........#...|........##..|.##########.|.###########|.##########.|........##..|...##...#...|..##........|.##########.|###########.|.##########.|..##........',
    recado: '############|##........##|#.##....##.#|#...#..#...#|#....##....#|#..........#|#..........#|#..........#|############',
    verlicencias: '............|############|#..........#|#.###..####.#|#.###.......#|#.###..####.#|#..#........#|#.###..##...#|#..........#|############',
    tarjetas: '..#########.|..#.......#.|########..#.|#......#..#.|#.#..#.#..#.|#......#..#.|#.####.#..#.|#......####.|########....'
  };
  const DICE = { verlicencias: 'Lo que ya sabe manejar', tarjetas: 'Todos los tuyos, y cómo eran antes', arcade: 'Tú lo controlas', pelear: 'Míralos pelear solos', retotar: 'Manda un reto por WhatsApp', retoabrir: '¿Te mandaron un reto?', otrotel: 'En vivo, con alguien más', vilano: 'Viene de su juego a jugar un día' };
  function mascara(id) { // el dibujo se usa de máscara: toma el color del botón y no estorba si el texto cambia
    const f = D[id].split('|'), y0 = Math.floor((12 - f.length) / 2); let p = '';
    f.forEach((r, y) => { for (const m of r.matchAll(/#+/g)) p += `M${m.index} ${y + y0}h${m[0].length}v1h-${m[0].length}z`; });
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" shape-rendering="crispEdges"><path d="${p}"/></svg>`)}")`;
  }
  window.iconoMono = mascara;
  const el = (tag, clase, texto) => { const o = document.createElement(tag); if (clase) o.className = clase; if (texto) o.textContent = texto; return o; };
  const vestir_ = (id, ancho) => { const b = $(id); b.classList.add('cuadro'); if (ancho) b.classList.add('ancho'); b.style.setProperty('--ico', mascara(id)); if (DICE[id]) b.dataset.dice = DICE[id]; return b; };
  const grupo = (titulo, ids, ...abajo) => { const r = el('div', 'rejilla'); r.style.setProperty('--n', ids.length); r.append(...ids.map(id => vestir_(id))); return [...(titulo ? [el('h2', 'grupo', titulo)] : []), r, ...abajo.map(x => typeof x === 'string' ? $(x) : x)]; };
  const limpiar = s => { for (const f of s.querySelectorAll(':scope > .fila')) if (!f.children.length) f.remove(); };

  // Jugar
  const jugar = document.querySelector('section[data-tab=jugar]'), ambos = document.querySelector('section[data-tab="jugar pelear"]');
  jugar.append(...grupo('De paseo', ['pueblobtn', 'explorar', 'laberinto'], 'labsel'), ...grupo('Maquinitas', ['pinturabtn', 'patosbtn', 'escondidasbtn', 'aviones', 'surfbtn', 'carreras', 'lluviaya', 'mentebtn'], 'karsel', 'mentesel').map(x => { if (x.className === 'rejilla') { x.classList.add('lado'); x.style.setProperty('--n', 2); } return x; }), ...grupo('De mesa', ['naval', 'loteria', 'cartas']));
  ambos.append(...grupo('Con alguien', ['abrirjuegos', 'otrotel'], 'jugar'), vestir_('vilano', true));
  // Pelear: son poquitos, así que caben con su explicación
  const pelea_ = $('arcade').closest('section'), reto_ = $('retotar').closest('section');
  $('arcadesel').before(vestir_('arcade', true)); $('retar').before(vestir_('pelear', true)); $('retosel').before(vestir_('retotar', true), vestir_('retoabrir', true));
  // Casa
  const casa = document.querySelector('section[data-tab=guarderia]'), check = el('label', 'recordar'), marca = Object.assign(el('input'), { type: 'checkbox', id: 'recordarme' });
  check.append(marca, 'Recordarme cada 4 días');
  const final = el('div', 'fila alfinal'); final.append($('liberar'), $('prueba'));
  casa.append(...grupo('Familia', ['otro', 'criar', 'vercaja', 'encajar'], 'cria', 'caja'), vestir_('tarjetas', true), vestir_('verlicencias', true), ...grupo('Tus cosas', ['vercosas', 'vertienda', 'veralbum', 'verdiario'], 'cosas', 'tienda', 'album', 'diario'),
    el('h2', 'grupo', 'Guardar'), vestir_('respaldo', true), check, ...grupo('', ['importar', 'exportar'], 'cuales', 'confirma'), $('ultimorespaldo'), ...($('iphoneya') ? [$('iphoneya')] : []), final);
  $('otro').removeAttribute('aria-pressed'); $('respaldo').textContent = 'Crear respaldo';
  [jugar, ambos, pelea_, reto_, casa].forEach(limpiar);
  // al abrir las opciones de un juego, que se vean sin tener que buscarlas
  for (const [id, que] of Object.entries({ carreras: 'karsel', arcade: 'arcadesel', pelear: 'retar', retotar: 'retosel', abrirjuegos: 'jugar', otrotel: 'red', exportar: 'cuales', importar: 'confirma' })) $(id).addEventListener('click', () => setTimeout(() => { if (!$(que).hidden) $(que).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 60));
  // la palomita es la misma que sale en el aviso
  marca.onchange = () => { bolsa.respRec = marca.checked; guardarBolsa(); };
  window.pintarRecordar = () => { marca.checked = bolsa.respRec !== false; $('respaldo').dataset.dice = $('ultimorespaldo').textContent; };
  document.querySelectorAll('nav button').forEach(b => b.addEventListener('click', () => { pedirRespaldo.pintar(); }));
  pintarRecordar();
})();
