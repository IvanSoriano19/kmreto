// Código de invitación escrito en casillas de un carácter. Se guarda como texto;
// una casilla vacía entre dos rellenas es un espacio.

export const LARGO_CODIGO = 6

export const codigoCompleto = codigo => /^[A-Z0-9]{6}$/.test(codigo)

// Aplica lo escrito o pegado en la casilla `i`. Devuelve el código resultante y
// la casilla a la que pasar el foco.
export function escribirCodigo(codigo, i, texto, pegado = false) {
  const limpio = texto.toUpperCase().replace(/[^A-Z0-9]/g, '')
  const casillas = codigo.padEnd(LARGO_CODIGO, ' ').split('')

  // Algunos teclados de móvil pegan sin evento "paste": llega como un cambio de
  // varios caracteres. Dos son solo teclear encima de una casilla ya rellena.
  const varios = pegado || limpio.length > 2
  const nuevos = varios ? limpio : limpio.slice(-1)
  // El código entero va siempre desde el principio, se pegue donde se pegue.
  const inicio = nuevos.length >= LARGO_CODIGO ? 0 : i

  if (!nuevos && !pegado) casillas[i] = ' '
  for (let n = 0; n < nuevos.length && inicio + n < LARGO_CODIGO; n++) casillas[inicio + n] = nuevos[n]

  return {
    codigo: casillas.join('').trimEnd(),
    foco: Math.min(inicio + nuevos.length, LARGO_CODIGO - 1),
  }
}
