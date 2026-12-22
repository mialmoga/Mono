// Foto del Mono con su carcasa LCD, para mandarla a quien quieras
const CIELOS = { dia: ['#d4e3b0', '#d4e3b0'], tarde: ['#f2b98a', '#d4e3b0'], noche: ['#232a5c', '#8d97b4'] };
async function armarFoto() {
  await document.fonts.load("20px 'Press Start 2P'").catch(() => {});
  const s = Juego.s, lienzo = document.createElement('canvas'), g = lienzo.getContext('2d');
  lienzo.width = 1080; lienzo.height = 1350;
  const color = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  g.fillStyle = '#1c1b29'; g.fillRect(0, 0, 1080, 1350);
  // carcasa
  const brillo = g.createRadialGradient(360, 260, 40, 540, 660, 800);
  brillo.addColorStop(0, color('--shell-l')); brillo.addColorStop(0.45, color('--shell')); brillo.addColorStop(1, color('--shell-d'));
  g.fillStyle = brillo; g.beginPath(); g.ellipse(540, 675, 500, 635, 0, 0, Math.PI * 2); g.fill();
  const texto = (t, y, px, c) => { g.fillStyle = c; g.textAlign = 'center'; g.font = `${px}px 'Press Start 2P', monospace`; g.fillText(t, 540, y, 760); };
  texto('MONO', 188, 48, '#ffffff');
  // pantalla: cielo de la hora, el mismo dibujo que ves en el juego y los datos
  g.fillStyle = '#2b2b3d'; g.fillRect(140, 250, 800, 800);
  const cielo = g.createLinearGradient(0, 270, 0, 1030), [a, b] = CIELOS[$('lcd').dataset.hora] || CIELOS.dia;
  cielo.addColorStop(0, a); cielo.addColorStop(1, b); g.fillStyle = cielo; g.fillRect(160, 270, 760, 760);
  if ($('lcd').dataset.hora === 'noche') { // luna y estrellas
    g.fillStyle = '#fff6c4'; g.beginPath(); g.arc(760, 420, 46, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; for (let i = 0; i < 28; i++) g.fillRect(180 + (i * 211) % 710, 290 + (i * 137) % 400, 7, 7);
  }
  g.imageSmoothingEnabled = false;
  render.render(escena, camara); // se dibuja justo antes de copiarlo
  g.drawImage(render.domElement, 160, 270, 760, 760);
  g.fillStyle = 'rgba(42,53,25,.14)'; for (let y = 270; y < 1030; y += 8) g.fillRect(160, y, 760, 2);
  if (s.nacida) {
    g.fillStyle = 'rgba(42,53,25,.85)'; g.fillRect(160, 920, 760, 110);
    texto(window.nombreAmigo?.() ? `${nombreDe(s)} y ${window.nombreAmigo()}` : nombreDe(s), 968, 36, '#d4e3b0');
    texto(s.muerta ? 'fantasma' : `${Juego.fase(s)}, ${(s.edad / 24).toFixed(1)} días`, 1012, 22, '#d4e3b0');
  }
  // botones
  for (const [x, y] of [[420, 1140], [540, 1185], [660, 1140]]) {
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(x, y + 9, 42, 0, 7); g.fill();
    g.fillStyle = color('--shell-l'); g.beginPath(); g.arc(x, y, 42, 0, 7); g.fill();
  }
  return lienzo;
}
let fotoLista = null;
const visor = Object.assign(document.createElement('div'), { id: 'visor', hidden: true });
document.body.append(visor);
async function tomarFoto() {
  const lienzo = await armarFoto(); sonar('nace');
  const blob = await new Promise(ok => lienzo.toBlob(ok, 'image/png'));
  const nombre = `mono-${Juego.s.nacida ? nombreDe(Juego.s).toLowerCase() : 'huevo'}.png`;
  fotoLista = new File([blob], nombre, { type: 'image/png' });
  const url = URL.createObjectURL(blob), img = Object.assign(document.createElement('img'), { src: url, alt: 'Foto de tu Mono' });
  const boton = (t, f) => Object.assign(document.createElement('button'), { textContent: t, onclick: f });
  const cerrarVisor = () => { visor.hidden = true; visor.replaceChildren(); URL.revokeObjectURL(url); };
  const fila = document.createElement('div');
  if (navigator.canShare?.({ files: [fotoLista] })) fila.append(boton('Compartir', () => navigator.share({ files: [fotoLista] }).catch(() => {})));
  fila.append(boton('Guardar', () => Object.assign(document.createElement('a'), { href: url, download: nombre }).click()), boton('Cerrar', cerrarVisor));
  visor.replaceChildren(img, fila); visor.hidden = false;
}
$('foto').onclick = tomarFoto;
