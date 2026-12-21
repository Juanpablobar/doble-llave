// Fotografías de Unsplash (licencia libre: https://unsplash.com/license).
// Para cambiar una foto, reemplaza su identificador y su descripción.
export const fotos = {
  tranvia: ['1784557301252-d9e534928819', 'Tranvía antiguo amarillo y blanco con el número 47, estacionado en una nave industrial'],
  tranvia2: ['1774365295941-8cbaf8e09d77', 'Interior de un tranvía antiguo con paredes de madera y asientos vacíos'],
  tranvia3: ['1778739973149-ddcebb8bf454', 'Cabina de un tranvía de noche, iluminada con luces rojas'],
  botica: ['1788487638290-b93e4e9333a0', 'Botica antigua con repisas llenas de frascos hasta el techo y un mostrador de madera labrada'],
  botica2: ['1777620843115-a317c59007d6', 'Tres repisas con hileras de frascos de vidrio etiquetados'],
  botica3: ['1794035715701-1d6f16aeb449', 'Botellas antiguas con etiquetas escritas a mano, casi en penumbra'],
  submarino: ['1791218611508-28745922e368', 'Interior de un submarino lleno de tuberías, válvulas y medidores, con una escotilla abierta al fondo'],
  submarino2: ['1760097776530-a6735733c73a', 'Dos compuertas redondas de acero rodeadas de medidores dentro de un submarino'],
  submarino3: ['1712874364529-2d17f6111bb1', 'Un ajolote rosa y uno negro entre plantas acuáticas'],
  cine: ['1577382144834-8a80d92b925c', 'Sala de cine antigua y vacía, con telón y butacas rojas'],
  cine2: ['1643553517154-24eb7fd86437', 'Butacas rojas vacías con la luz del proyector encendida al fondo'],
  cine3: ['1614014783958-369b9429da66', 'Filas de butacas rojas frente a una pantalla en blanco'],
  boveda: ['1566254488277-aebfe9ebb6a8', 'Puerta redonda de acero de una bóveda bancaria con su mecanismo a la vista'],
  boveda2: ['1710981855156-1dd4b48e668d', 'Mecanismo de latón y acero de una cerradura de bóveda'],
  boveda3: ['1777652062282-9b2985cd28d9', 'Puerta dorada de una bóveda entreabierta hacia un pasillo oscuro'],
  recepcion: ['1572987668898-0082f2567a11', 'Campana de mano y buzón para llaves en un mostrador de madera'],
  cumple: ['1714978444614-7a197c2309ee', 'Grupo de amigos con gorros de fiesta soplando las velas de un pastel'],
  empresa: ['1576267423445-b2e0074d68a4', 'Equipo de trabajo celebrando alrededor de una computadora'],
  escuela: ['1758270705657-f28eec1a5694', 'Estudiantes tomándose una selfie en un salón de clases'],
};

const url = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&amp;fit=crop&amp;ar=8:5&amp;w=${w}&amp;q=70`;

// alt: false deja la foto como decorativa (cuando el texto de junto ya dice lo mismo)
export function foto(clave, { alt = false, sizes = '100vw', pronto = false } = {}) {
  const [id, texto] = fotos[clave];
  return `<img class="scene" src="${url(id, 800)}" srcset="${[320, 480, 800, 1200, 1600].map(w => `${url(id, w)} ${w}w`).join(', ')}" sizes="${sizes}" width="800" height="500" alt="${alt ? texto : ''}"${pronto ? '' : ' loading="lazy"'} decoding="async">`;
}
