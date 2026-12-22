// La libretita: cómo se juega, por temas
const GUIA = [
  ['Cuidarlo', ['La manzana abre la despensa. Muchas golosinas lo enferman.', 'Luna: dormir. Gota: bañar. Moño: jugar. Pesa: entrenar. Cruz: curar.', 'Toca a tu Mono para hacerle mimos.', 'Cada Mono tiene una comida favorita. ¡Adivínala!']],
  ['Crecer', ['Huevo, bebé, niño, joven, adulto, viejo y fantasma.', 'Cómo lo cuidas y entrenas decide en qué se convierte.', 'Compañero eterno no muere por descuido ni de viejo. Sobreviviente sí.', 'Dos adultos bien cuidados pueden tener un huevo (Guardería, Criar).']],
  ['Monedas', ['Lluvia de comida, misiones del día y medallas.', 'Favores a los vecinos del pueblo.', 'Vender lo que cosechas y pescas en la tienda.', 'Explorar encuentra huevos y criaturas.']],
  ['El pueblo', ['Entra por Juegos, Pueblo. Muévete con la palanca.', 'Tu casa: compra muebles y ponlos donde estás parado.', 'La tienda: comprar y vender.', 'La arena: 6 rivales. Con 2 victorias se abre el bosque (norte) y con 4 la playa (este).']],
  ['Huerto y pesca', ['El huerto está a la izquierda de tu casa: sembrar, regar y cosechar.', 'Zanahoria 1 h, jitomate 3 h, cempasúchil 4 h, fresa 6 h, calabaza 8 h.', 'Pesca en la orilla de la playa: espera quieto y jala cuando diga ¡PICA!', 'El pez luna solo sale de noche.']],
  ['Música', ['Suena en el pueblo, los combates y los juegos. En casa hay silencio.', 'En el engrane de abajo, el botón Música cambia el sabor: cumbia, game boy, tranqui o sin música. El botón Sonido apaga todo.']],
  ['Evolución', ['Cuando le toca, no evoluciona solo: te espera. Brilla y tiembla.', 'En el corazón (sus estadísticas) toca ¡Evolucionar! y mira.', 'La forma que le toca depende de cómo lo cuidaste hasta que quedó listo.']],
  ['Voladores', ['Los que nacen con alas vuelan, y a unos pocos les brotan al evolucionar. Se hereda.', 'En las peleas: salta otra vez en el aire y deja la palanca arriba para planear. Aguantan un poco menos.', 'En el pueblo vuelan y van más rápido.']],
  ['El mar', ['Los acuáticos tienen su casa bajo el agua. Algunos nacen así y a otros les salen aletas al evolucionar. Se hereda.', 'En el pueblo, ve a la orilla del mar y toca Bucear. Hay perlas, un cofre y un barco hundido.', 'Si tu Mono no nada, compra en la tienda un snorkel (1 buceo) o una escafandra (6).', 'Para visitar a un Mono acuático también se necesita.', 'Acércate a un pez y toca Atrapar. Hay 8 especies: júntalas y ganas el Gran acuario.', 'Don Pulpo pide un favor al día.', 'En tierra, los acuáticos usan su pecera sola. Si los dos que pelean nadan, la pelea es en el fondo del mar, con saltos flotados.', 'En los muebles del pueblo hay cosas de mar: cama concha, cofre y ancla.']],
  ['Tarjetas', ['Guardería, Exportar, Este Mono: sale una tarjeta PNG que trae a tu Mono adentro. Gírala con el dedo.', 'Para compartirla mándala como DOCUMENTO. Si la mandas como foto, pierde sus datos.', 'Importar carga la tarjeta: la ves y decides si lo adoptas. Las que cargas quedan en el botón Tarjetas.']],
  ['Carreritas', ['En Juegos, Carreritas. Corres contra tus otros Monos despiertos y con energía; si faltan, entran vecinos.', 'Acelera solo. Gira el volante arrastrando el dedo de lado. Deja pisado el pedal de derrape en las curvas y suéltalo para el turbo.', 'Las cajas dan objetos: popó, manzana turbo, burbuja o un disparo.', 'Los voladores planean en las rampas. Si tu Mono nada, hay pista en el fondo del mar.']],
  ['Diario', ['En Guardería, toca Diario. Se escribe solo: cuando nace, crece, gana, tiene crías o hace algo por primera vez.', 'Si tu Mono se va, su historia queda guardada.']],
  ['Panteón', ['Arriba a la derecha del pueblo. Ahí quedan los que se fueron.', 'Llévales cempasúchil. De noche salen a platicar.']],
  ['Clima y fiestas', ['La lluvia riega tu huerto y los peces pican más rápido.', 'Las tormentas lo asustan. Después de llover sale el arcoíris.', 'San Valentín, primavera, septiembre, Halloween y Navidad traen adornos y regalos.']],
  ['Competir', ['Pelea arcade: palanca y botones. Al llenar la barra, Especial suelta el poder de tu elemento; si con él ganas, hay remate.', 'Laberinto y Mente: mientras más practica, mejor compite.', 'Batalla naval, lotería y guerra de cartas están en Juegos.', 'En las cartas, tu Mono entra a tu mazo con sus fuerzas entrenadas.', 'Entre dos teléfonos pueden apostar monedas. Si te rindes a media partida, pagas.', 'Los power-ups se compran en la tienda.']],
  ['Con amigos', ['En Juegos o Pelear toca Otro teléfono. Uno crea la sala y el otro se une.', 'Escaneen los QR. Deben estar en el mismo wifi o hotspot.', 'Ya conectados, el Mono del otro aparece junto al tuyo. Con Pueblo juntos pasean por el pueblo de quien creó la sala; la visita trae un regalito al día.', 'También pueden mandarse Recaditos (se guardan en Mis cosas) e Intercambiar: los accesorios de la tienda cambian de dueño y los cromos se comparten.', 'Pueden pelear, apostar, criar y jugar juntos.', 'Jefe entre dos: los dos Monos contra un monstruo gigante. Cuando avisa, esquiven. Si sueltan el Especial casi juntos, se combinan. Si tu equipo cae, agáchate a su lado para levantarlo.', 'Respalda tu Mono antes de jugarte algo.']],
  ['Ligas', ['Novatos (menos de 10 días): a muerte. El que pierde queda de fantasma y el ganador lo absorbe.', 'Veteranos (10 días o más): duelo de honor. El que pierde cede 2 de fuerza y 2 de defensa. Uno al día por rival.', 'Solo eterno con eterno y sobreviviente con sobreviviente, con fuerzas parecidas.', 'A quien ya absorbiste no le puedes volver a pelear a muerte.']],
  ['Tus cosas', ['Guardería, Mis cosas: todo lo que tienes y cómo conseguir lo que falta.', 'La Caja guarda Monos sin que pase el tiempo.', 'Guardería, Exportar, Respaldo: guarda todo. Hazlo de vez en cuando.', 'Para regalar un Mono sin tus cosas, exporta solo el personaje.']]];
const libreta = Object.assign(document.createElement('div'), { id: 'libreta', hidden: true });
$('lcd').append(libreta);
function abrirGuia() {
  if (!libreta.hidden) { libreta.hidden = true; return; }
  const cerrarG = Object.assign(document.createElement('button'), { textContent: 'Cerrar', className: 'cierra', onclick: () => libreta.hidden = true });
  libreta.replaceChildren(cerrarG, Object.assign(document.createElement('h2'), { textContent: 'Libretita' }), ...GUIA.map(([tema, renglones]) => {
    const d = document.createElement('details');
    d.append(Object.assign(document.createElement('summary'), { textContent: tema }), ...renglones.map(r => Object.assign(document.createElement('p'), { textContent: r })));
    d.ontoggle = () => { if (d.open) for (const o of libreta.querySelectorAll('details')) if (o !== d) o.open = false; };
    return d;
  }));
  libreta.hidden = false; libreta.scrollTop = 0;
}
$('guia').onclick = abrirGuia;
