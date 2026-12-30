// Textos editables. guest, unit y cabin también identifican los datos de la toma.
export const weekendStory = {
  guest: 'Alejandra Morales',
  firstName: 'Alejandra',
  unit: 'Ceiba 2',
  cabin: 'Cabaña Luna',
  campsiteType: 'Espacio para casa rodante',
}

export const weekendCopy = {
  chat: [
    'Hola, somos cuatro. Podemos ir en casa rodante o quedarnos en una cabaña.',
    '¿Qué tienen disponible este fin de semana?',
  ],
  typing: 'Escribiendo…',
  choice: 'Perfecto, vamos en casa rodante.',
  notebookTitle: '¿Qué está libre este fin de semana?',
  departure: 'La familia de Alejandra se va. ¿Cuánto le falta pagar?',
  search: 'Busca por fechas y número de huéspedes.',
  options: 'Encuentra las opciones disponibles.',
  overview: 'Consulta la ocupación de todo el camping.',
  unit: `Revisa las fechas de ${weekendStory.unit}.`,
  booking: 'Confirma la reserva de Alejandra.',
  arrival: 'La familia llega al camping.',
  balance: (amount: string) => `A Alejandra le faltan ${amount}.`,
  payment: 'Registra el pago y consulta el saldo.',
  today: 'También sabes cuánto te falta cobrar en total.',
  dynamic: {
    options: 'Opciones disponibles',
    balance: '¿Cuánto falta cobrar?',
    today: 'Hoy',
  },
  closing: ['Menos cuentas.', 'Más tiempo para tus huéspedes.'],
  descriptor: ['Gestión de campings', 'y pequeños alojamientos'],
  website: 'maytu.app',
  notebook: {
    arrivalDay: 'Viernes',
    paymentDay: 'Domingo',
    guest: weekendStory.guest,
    accommodation: 'Casa rodante gris',
    question: '¿Dejó anticipo?',
    previousStay: ['Marta · tienda de campaña', 'Pagó $18.000'],
    currentStay: ['Lucía · tienda de campaña', 'Paga al salir'],
    anotherStay: ['Luis · casa rodante', 'Paga al salir'],
    advance: (amount: string) => `Anticipo ${amount}`,
  },
}

export const photoCopy = {
  opening: 'Se acerca el\nfin de semana.',
  questions: [
    { name: weekendStory.firstName, text: '¿Tienen lugar para cuatro?' },
    { name: 'Mateo', text: '¿Cuánto cuesta una cabaña?' },
    { name: 'Sofía', text: '¿Puedo pagar una parte ahora?' },
    { name: 'Diego', text: '¿Hasta qué hora podemos llegar?' },
  ],
  availability: '¿Qué tengo libre\nlas dos noches?',
  intro: 'Te presentamos',
  chat: {
    placeholder: 'Escribe un mensaje',
    reply: '¡Hola! ¿Vienen en casa rodante o prefieren una cabaña?',
    followUp: 'Aún no decidimos. ¿Qué hay del viernes al domingo?',
  },
  dates: 'Del viernes\nal domingo',
  calendar: 'La ocupación del mes\nde un vistazo.',
  confirmed: 'Reserva confirmada',
  friday: 'Llegó el viernes.',
  sunday: 'Ya es domingo.',
  returnHome: 'Es hora de volver.',
  doubt: '¿Dejó un anticipo?',
  balance: '¿Cuánto le falta\npagar?',
  paid: 'Cuenta al día.',
  today: '¿Y el resto\ndel camping?',
}
