export const precios = [
  { min: 2, max: 2, pp: 390 }, { min: 3, max: 3, pp: 350 }, { min: 4, max: 4, pp: 320 }, { min: 5, max: 6, pp: 290 }, { min: 7, max: 8, pp: 270 },
];
export const descuentoEntreSemana = 50; // pesos por persona, de martes a jueves
export const cupon = { codigo: 'TINACO', pct: 10, combinacion: '472' };

export const sedes = [
  { id: 'roma', nombre: 'Casa Roma', ciudad: 'Ciudad de México', dir: 'Calle Cerrajeros 60, Roma Norte', nota: 'La casa original, con los cinco cuartos y un patio para eventos.',
    llegar: [['Metro', 'A 6 minutos a pie de Insurgentes, línea 1.'], ['Bici', 'Hay racks en la entrada para ocho bicicletas.'], ['Coche', 'Estacionamiento con convenio a media cuadra: 60 pesos por tres horas.']], tel: '55 5555 0160' },
  { id: 'americana', nombre: 'Casa Americana', ciudad: 'Guadalajara', dir: 'Calle Picaporte 118, Colonia Americana', nota: 'Tres cuartos en una sola planta, sin escalones de la banqueta al juego.',
    llegar: [['Tren ligero', 'A 8 minutos a pie de Juárez, líneas 1 y 2.'], ['Bici', 'Los racks están en el pasillo lateral.'], ['Coche', 'Seis lugares propios, sin costo mientras juegas.']], tel: '33 5555 0118' },
];

export const cuartos = [
  { id: 'tranvia', nombre: 'El último tranvía', color: '#4a30a0', suave: '#ece7fb', min: 2, max: 6, dif: 2, edad: 10, susto: 1, ninos: true, primera: true, sedes: ['roma', 'americana'],
    alt: 'Un tranvía color crema y naranja detenido de noche, con cuatro ventanas encendidas y un pasajero de sombrero',
    corto: 'Es 1957 y te quedaste dormido en la Ruta 60. El tranvía sigue avanzando, pero ya no hay conductor.',
    historia: ['Subiste en Tacubaya y cerraste los ojos un minuto. Cuando los abres, el vagón está vacío, salvo por un señor de sombrero que no contesta y un maletín que nadie reclama.', 'El tranvía pasa de largo cada parada. Hay que descubrir quién iba manejando, qué lleva el maletín y cómo accionar el freno antes de la terminal.'],
    haces: ['Perforar boletos para descifrar la ruta', 'Usar el tablero real de un tranvía restaurado', 'Escuchar los anuncios del altavoz: algunos mienten'],
    ideal: 'Es el que recomendamos para empezar: las pistas siguen un orden claro y todo el equipo tiene algo que hacer.',
    susto_txt: 'Ninguno. Hay sonido de lluvia y luces que parpadean.', esfuerzo: 'Bajo. Se juega de pie y hay cuatro asientos.', acceso: 'Accesible en silla de ruedas en las dos casas.' },
  { id: 'botica', nombre: 'La botica de doña Remedios', color: '#0d7a5c', suave: '#def3ea', min: 2, max: 5, dif: 3, edad: 12, susto: 1, ninos: false, primera: true, sedes: ['roma', 'americana'],
    alt: 'Una botica antigua con tres repisas llenas de frascos de colores, una balanza, un mortero y un gato negro en el mostrador',
    corto: 'Doña Remedios curaba todo menos su mala memoria. Escondió su última receta en la botica y hoy la necesitas.',
    historia: ['Durante cincuenta años, medio barrio se curó con los frascos de doña Remedios. Ella anotaba cada receta en clave para que su competencia no las copiara, y luego se le olvidaba la clave.', 'Tu equipo tiene una hora para reconstruir el remedio más famoso de la casa: pesar, mezclar y leer entre líneas. El gato lo sabe todo y no piensa ayudar.'],
    haces: ['Pesar ingredientes en una balanza de verdad', 'Reconocer aromas de hierbas y especias', 'Mezclar líquidos que cambian de color'],
    ideal: 'Para quienes disfrutan observar con calma. Hay más de cien frascos y casi todos dicen algo.',
    susto_txt: 'Ninguno. El gato es de utilería.', esfuerzo: 'Bajo. Hay que alcanzar repisas a 1.80 m entre todos.', acceso: 'Accesible en silla de ruedas en las dos casas. Avísanos si tienes alergias: usamos lavanda, canela y clavo.' },
  { id: 'submarino', nombre: 'Submarino Axolote', color: '#0b7487', suave: '#dbf4f7', min: 2, max: 8, dif: 1, edad: 6, susto: 0, ninos: true, primera: true, sedes: ['roma', 'americana'],
    alt: 'El interior de un submarino turquesa con una ventana redonda por la que se asoman dos ajolotes rosas',
    corto: 'Hay un submarino secreto bajo los canales de Xochimilco. Su tripulación son ajolotes y necesitan refuerzos.',
    historia: ['Bajo las trajineras navega el Axolote, una nave de investigación con palancas, medidores y un periscopio que siempre apunta al lado equivocado.', 'El motor se apagó cerca del fondo. Para volver a la superficie hay que repartirse los puestos y coordinarse: quien ve los mapas no puede tocar los controles.'],
    haces: ['Repartirse los puestos de capitán, radio y máquinas', 'Mover palancas y válvulas al mismo tiempo', 'Traducir lo que dicen los ajolotes'],
    ideal: 'Hecho para familias. Cada puesto tiene retos a la altura de los niños y otros que sí ponen a pensar a los adultos.',
    susto_txt: 'Ninguno. Hay luz todo el tiempo.', esfuerzo: 'Medio. Hay palancas y un túnel de gateo que se puede rodear.', acceso: 'Accesible en silla de ruedas en las dos casas, por la ruta sin túnel.' },
  { id: 'cine', nombre: 'Función de medianoche', color: '#a3163a', suave: '#fbe3e9', min: 3, max: 7, dif: 4, edad: 14, susto: 3, ninos: false, primera: false, sedes: ['roma'],
    alt: 'Una sala de cine antigua con cortinas rojas, la cuenta regresiva en el número 3 y un solo espectador sentado',
    corto: 'El cine Ópalo cerró en 1983 a media película. Esta noche el proyector se encendió solo.',
    historia: ['Nadie vio el final de aquella función. Se fue la luz, el público salió a la calle y el proyeccionista no volvió a aparecer. La cinta sigue puesta en el carrete.', 'Hay que entrar a la sala, encontrar las escenas que faltan y proyectarlas en orden. La película se va dando cuenta de que la están mirando.'],
    haces: ['Montar y proyectar cinta de verdad', 'Buscar pistas entre las butacas y tras la pantalla', 'Separarse: una parte del equipo queda en la cabina'],
    ideal: 'Para grupos que ya jugaron alguna vez y quieren sentir un poco de nervios.',
    susto_txt: 'Medio. Hay oscuridad, ruidos y dos sobresaltos. Nadie te toca ni te persigue.', esfuerzo: 'Medio. La cabina se alcanza por una escalera de doce peldaños.', acceso: 'La sala es accesible en silla de ruedas. La cabina de proyección, no.' },
  { id: 'boveda', nombre: 'Bóveda 9', color: '#b8430f', suave: '#fdeadd', min: 4, max: 8, dif: 5, edad: 14, susto: 1, ninos: false, primera: false, sedes: ['roma'],
    alt: 'La puerta redonda de una bóveda de acero, rodeada de cajas de seguridad anaranjadas y lingotes de oro',
    corto: 'Un banco te contrató para probar su bóveda. Si logras salir con el lingote, tendrán que cambiarla.',
    historia: ['El Banco del Poniente presume que nadie ha vaciado su novena bóveda. Para demostrarlo, invitó a tu equipo a intentarlo con permiso firmado y una hora en el reloj.', 'Son tres cerraduras distintas y ninguna se abre desde un solo lugar. Van a tener que dividirse, pasarse información y confiar en lo que el otro dice que está viendo.'],
    haces: ['Abrir cajas de seguridad con llaves pares', 'Girar el volante de una puerta de 400 kilos', 'Cruzar un pasillo de sensores sin activarlos'],
    ideal: 'El más difícil de la casa. Conviene venir con al menos cinco personas y un par de juegos encima.',
    susto_txt: 'Bajo. Suena una alarma fuerte dos veces.', esfuerzo: 'Alto. Hay que agacharse, estirarse y empujar.', acceso: 'El pasillo de sensores tiene un escalón de 15 cm. Podemos poner rampa si nos avisas un día antes.' },
];
export const dificultad = ['', 'Muy fácil', 'Fácil', 'Media', 'Difícil', 'Muy difícil'];
export const sustos = ['Sin sustos', 'Sin sustos', 'Algo de tensión', 'Con sustos'];

export const faq = [
  ['¿De verdad nos encierran?', 'No. La puerta por la que entras se puede abrir desde adentro en cualquier momento con un botón verde. Si alguien necesita salir un rato, sale y vuelve a entrar.'],
  ['¿Qué pasa si no resolvemos el cuarto?', 'Tu anfitrión entra, les enseña lo que faltó y les cuenta el final de la historia. Nadie se va con la duda.'],
  ['¿Cómo pedimos pistas?', 'Por radio, cuantas veces quieran y sin penalización. Si los vemos atorados, preguntamos antes de ayudar.'],
  ['¿Jugaremos con desconocidos?', 'Nunca. El cuarto es solo para tu grupo, aunque sean dos.'],
  ['¿Pueden entrar niños?', 'Sí, en los cuartos marcados para su edad. Los menores de 14 años juegan con al menos una persona adulta dentro. Los menores de 6 pueden acompañar gratis en Submarino Axolote.'],
  ['¿Podemos cambiar o cancelar?', 'Hasta 24 horas antes, sin costo. Después de eso puedes mover la fecha una vez si hay lugar.'],
  ['¿Y si llegamos tarde?', 'Los esperamos 15 minutos con el juego completo. Más tarde podemos recibirlos, pero el reloj se acorta para respetar al siguiente grupo.'],
  ['¿Se pueden tomar fotos?', 'Adentro no, para no arruinarle el juego a nadie. Al salir hay foto de equipo en la recepción y te la llevas en el celular.'],
];
