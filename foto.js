// Foto del Mono con su carcasa LCD, para mandarla a quien quieras
const CIELOS = { dia: ['#d4e3b0', '#d4e3b0'], tarde: ['#f2b98a', '#d4e3b0'], noche: ['#232a5c', '#8d97b4'] };
async function armarFoto() {
  await document.fonts.load("20px 'Press Start 2P'").catch(() => {});
  const s = Juego.s, lienzo = document.createElement('canvas'), g = lienzo.getContext('2d');
  lienzo.width = 1080; lienzo.height = 1350;
  const color = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  g.fillStyle = '#1c1b29'; g.fillRect(0, 0, 1080, 1350);
  // carcasa: un poco más ancha y alta que la pantalla, para que las esquinas no se salgan
  await pintarCarcasa(g, color);
  const texto = (t, y, px, c) => { g.fillStyle = c; g.textAlign = 'center'; g.font = `${px}px 'Press Start 2P', monospace`; g.fillText(t, 540, y, 760); };
  texto('MONO', 188, 48, material === 'cromada' && !window.carcasaEspecial?.() ? '#1c1b29' : '#ffffff');
  // pantalla: cielo de la hora, el mismo dibujo que ves en el juego y los datos
  // todo lo de la pantalla se dibuja a 760 y se encoge para que quepa bien dentro
  g.save(); g.translate(540, 635); g.scale(0.92, 0.92); g.translate(-540, -650);
  g.fillStyle = '#2b2b3d'; g.fillRect(140, 250, 800, 800);
  const cielo = g.createLinearGradient(0, 270, 0, 1030), [a, b] = CIELOS[$('lcd').dataset.hora] || CIELOS.dia;
  cielo.addColorStop(0, a); cielo.addColorStop(1, b); g.fillStyle = cielo; g.fillRect(160, 270, 760, 760);
  if ($('lcd').dataset.hora === 'noche') { // luna y estrellas
    g.fillStyle = '#fff6c4'; g.beginPath(); g.arc(760, 420, 46, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; for (let i = 0; i < 28; i++) g.fillRect(180 + (i * 211) % 710, 290 + (i * 137) % 400, 7, 7);
  }
  g.imageSmoothingEnabled = limpio; g.imageSmoothingQuality = 'high';
  render.render(escena, camara); // se dibuja justo antes de copiarlo
  g.drawImage(render.domElement, 160, 270, 760, 760);
  g.fillStyle = 'rgba(42,53,25,.14)'; for (let y = 270; !limpio && y < 1030; y += 8) g.fillRect(160, y, 760, 2);
  if (s.nacida) {
    g.fillStyle = 'rgba(42,53,25,.85)'; g.fillRect(160, 920, 760, 110);
    texto(window.nombreAmigo?.() ? `${nombreDe(s)} y ${window.nombreAmigo()}` : nombreDe(s), 968, 36, '#d4e3b0');
    texto(s.muerta ? 'fantasma' : `${Juego.fase(s)}, ${(s.edad / 24).toFixed(1)} días`, 1012, 22, '#d4e3b0');
  }
  g.restore();
  // botones
  const piezaBoton = await window.cascoBoton?.();
  for (const [x, y] of [[420, 1140], [540, 1185], [660, 1140]]) {
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(x, y + 9, 42, 0, 7); g.fill();
    if (piezaBoton) { g.drawImage(piezaBoton, x - 46, y - 46, 92, 92); continue; }
    g.fillStyle = material === 'cromada' ? '#dfe3ee' : color('--shell-l'); g.beginPath(); g.arc(x, y, 42, 0, 7); g.fill();
  }
  return lienzo;
}
async function pintarCarcasa(g, color) {
  const pieza = await window.cascoFoto?.(); if (pieza) return void g.drawImage(pieza, 15, 15, 1050, 1320);
  const tono = +(color('--shell').match(/\d+/)?.[0] || 330);
  const huevo = () => { g.beginPath(); g.ellipse(540, 675, 525, 660, 0, 0, Math.PI * 2); };
  const degradado = (puntos, x0 = 60, y0 = 120, x1 = 1020, y1 = 1230) => { const d = g.createLinearGradient(x0, y0, x1, y1); puntos.forEach(([p, c]) => d.addColorStop(p, c)); return d; };
  const brillo = (x, y, r, puntos) => { const d = g.createRadialGradient(x, y, 20, 540, 675, r); puntos.forEach(([p, c]) => d.addColorStop(p, c)); return d; };
  huevo();
  if (material === 'clara') {
    const placa = new Image(); placa.src = PLACA; await placa.decode().catch(() => {});
    g.save(); g.clip(); g.drawImage(placa, 15, 15, 1050, 1320);
    g.fillStyle = `hsl(${tono} 75% 62% / .36)`; g.fillRect(0, 0, 1080, 1350);
    g.fillStyle = brillo(330, 250, 800, [[0, 'rgba(255,255,255,.55)'], [0.35, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, 1080, 1350); g.restore();
    huevo(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 9; g.stroke();
    return;
  }
  g.fillStyle = material === 'cromada' ? degradado([[0, '#fff'], [0.14, `hsl(${tono} 35% 70%)`], [0.29, `hsl(${tono} 30% 30%)`], [0.37, `hsl(${tono} 35% 70%)`], [0.44, '#fff'], [0.55, `hsl(${tono} 35% 70%)`], [0.71, `hsl(${tono} 30% 36%)`], [0.83, '#fff'], [1, `hsl(${tono} 30% 40%)`]])
    : material === 'mate' ? degradado([[0, `hsl(${tono} 72% 66%)`], [0.45, color('--shell')], [1, `hsl(${tono} 65% 52%)`]])
    : brillo(360, 260, 800, [[0, color('--shell-l')], [0.45, color('--shell')], [1, color('--shell-d')]]);
  g.fill();
}
let fotoLista = null;
const visor = Object.assign(document.createElement('div'), { id: 'visor', hidden: true });
document.body.append(visor);
async function tomarFoto() {
  const lienzo = await armarFoto(); sonar('nace');
  mostrarImagen(await new Promise(ok => lienzo.toBlob(ok, 'image/png')), `mono-${Juego.s.nacida ? nombreDe(Juego.s).toLowerCase() : 'huevo'}.png`, 'Foto de tu Mono');
}
function mostrarImagen(blob, nombre, alt, texto, nota) {
  fotoLista = new File([blob], nombre, { type: 'image/png' });
  const url = URL.createObjectURL(blob), img = Object.assign(document.createElement('img'), { src: url, alt });
  const boton = (t, f) => Object.assign(document.createElement('button'), { textContent: t, onclick: f });
  const cerrarVisor = () => { visor.hidden = true; visor.replaceChildren(); URL.revokeObjectURL(url); };
  const fila = document.createElement('div');
  if (navigator.canShare?.({ files: [fotoLista] })) fila.append(boton('Compartir', () => navigator.share({ files: [fotoLista], ...(texto && { text: texto }) }).catch(() => {})));
  fila.append(boton('Guardar', () => Object.assign(document.createElement('a'), { href: url, download: nombre }).click()), boton('Cerrar', cerrarVisor));
  visor.replaceChildren(img, ...(nota ? [Object.assign(document.createElement('p'), { textContent: nota })] : []), fila); visor.hidden = false;
}
$('foto').onclick = tomarFoto;
