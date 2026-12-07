// Fechas en formato ISO (AAAA-MM-DD) y en hora local. Se evita toISOString(),
// que convierte a UTC y, pasada la medianoche en España, devuelve el día anterior.

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

export function fechaISO(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${fecha.getFullYear()}-${mes}-${dia}`
}

export const hoyISO = () => fechaISO(new Date())

// Fecha local a partir de 'AAAA-MM-DD' (new Date('AAAA-MM-DD') la leería en UTC).
export const desdeISO = iso => new Date(`${iso}T00:00:00`)

// "7 dic"
export function diaMes(iso) {
  const d = desdeISO(iso)
  return `${d.getDate()} ${MESES[d.getMonth()]}`
}

// "7 dic 2026"
export const fechaCorta = iso => `${diaMes(iso)} ${desdeISO(iso).getFullYear()}`

export function tiempoRelativo(fecha) {
  const min = Math.floor((Date.now() - new Date(fecha).getTime()) / 60000)
  const h = Math.floor(min / 60)
  const d = Math.floor(h / 24)
  if (d > 0) return d === 1 ? 'ayer' : `hace ${d} días`
  if (h > 0) return `hace ${h}h`
  if (min > 0) return `hace ${min} min`
  return 'ahora'
}
