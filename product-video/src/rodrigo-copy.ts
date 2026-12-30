// Textos editables del video. Los importes de Rodrigo se leen de la captura.
export const rodrigoCopy = {
  opening: ['La familia de Rodrigo se va.', '¿Cuánto le falta pagar?'],
  balance: (amount: string) => [`A Rodrigo le faltan ${amount}.`],
  today: ['También sabes cuánto', 'te falta cobrar en total.'],
  closing: ['Menos cuentas.', 'Más tiempo para tus huéspedes.'],
  descriptor: ['Gestión de campings', 'y pequeños alojamientos'],
  website: 'maytu.app',
  notebook: {
    arrivalDay: 'Domingo',
    paymentDay: 'Lunes',
    guest: 'Rodrigo Salazar',
    accommodation: 'Casa rodante gris',
    question: '¿Dejó anticipo?',
    previousStay: ['Marta · tienda de campaña', 'Pagó $18.000'],
    currentStay: ['Lucía · tienda de campaña', 'Paga al salir'],
    anotherStay: ['Luis · casa rodante', 'Paga al salir'],
    advance: (amount: string) => `Anticipo ${amount}`,
  },
}

export const formatTourMoney = (amount: number) =>
  `$${new Intl.NumberFormat('es-CL').format(amount)}`
