import { desdeISO, fechaISO } from './fechas'

// Orden de deportes tal y como aparece en el selector de "Nueva actividad".
// Los iconos de línea viven en components/icons.jsx.
export const DEPORTES = ['Correr', 'Caminar', 'Bici', 'Trail', 'Senderismo', 'Nadar', 'Bici estática', 'Esquí o snow', 'Otro']

// Deportes en los que cada km no cuenta como uno, según lo que cuestan. En
// `distancia_km` se guardan ya los km que cuentan, así que las sumas, metas y
// clasificaciones no tienen que saber nada de esto.
const FACTORES = { Nadar: 2.5, 'Bici estática': 0.5, 'Esquí o snow': 0.5 }

export const factorDe = deporte => FACTORES[deporte] ?? 1

// Km que cuentan, con los dos decimales que guarda la base de datos.
export const kmQueCuentan = (km, deporte) => Math.round(km * factorDe(deporte) * 100) / 100

// '1.5 km × 2.5' para una actividad convertida; null si cuenta tal cual. Al
// deshacer una reducción se pierde el segundo decimal, por eso no se enseña.
export function detalleConversion({ deporte, distancia_km }) {
  const factor = factorDe(deporte)
  if (factor === 1) return null
  const reales = Number((distancia_km / factor).toFixed(factor > 1 ? 2 : 1))
  return `${reales} km × ${factor}`
}

// Suma de km de una lista de actividades ({ distancia_km }).
export const sumaKm = acts => acts.reduce((s, a) => s + Number(a.distancia_km), 0)

// Porcentaje entero de `valor` sobre `meta`, entre 0 y 100.
export const porcentaje = (valor, meta) => (meta ? Math.min(Math.round((valor / meta) * 100), 100) : 0)

// Km por día de la semana actual (lunes a domingo).
export function semanaActual(acts) {
  const lunes = new Date()
  lunes.setDate(lunes.getDate() - ((lunes.getDay() + 6) % 7))
  const kmPorDia = kmAgrupados(acts, a => a.fecha)
  const vals = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(lunes)
    d.setDate(lunes.getDate() + i)
    return kmPorDia.get(fechaISO(d)) || 0
  })
  return { labels: ['L', 'M', 'X', 'J', 'V', 'S', 'D'], vals }
}

// Km por mes de los últimos `n` meses (incluido el actual).
export function mesesRecientes(acts, n = 6) {
  const hoy = new Date()
  const meses = Array.from({ length: n }, (_, i) => new Date(hoy.getFullYear(), hoy.getMonth() - (n - 1 - i), 1))
  const kmPorMes = kmAgrupados(acts, a => a.fecha.slice(0, 7))
  return {
    labels: meses.map(d => d.toLocaleDateString('es-ES', { month: 'short' })),
    vals: meses.map(d => kmPorMes.get(fechaISO(d).slice(0, 7)) || 0),
  }
}

function kmAgrupados(acts, clave) {
  const km = new Map()
  for (const a of acts) km.set(clave(a), (km.get(clave(a)) || 0) + Number(a.distancia_km))
  return km
}

// [['diciembre de 2026', [...]], ...] respetando el orden de entrada.
export function agruparPorMes(acts) {
  const grupos = new Map()
  for (const a of acts) {
    const mes = desdeISO(a.fecha).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
    if (!grupos.has(mes)) grupos.set(mes, [])
    grupos.get(mes).push(a)
  }
  return [...grupos]
}

export function deporteMasFrecuente(acts) {
  const veces = new Map()
  for (const a of acts) veces.set(a.deporte, (veces.get(a.deporte) || 0) + 1)
  return [...veces].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}
