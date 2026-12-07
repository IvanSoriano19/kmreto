import { fechaCorta } from './fechas'

// Reglas de los grupos. Las actividades son de cada persona; qué actividades
// cuentan en cada grupo lo decide la vista `actividades_reto` de Supabase
// (desde que te uniste, dentro de las fechas del grupo y solo los deportes que
// cuentan). `cuentaEnGrupo` repite esa regla en el navegador para avisar, al
// registrar, de en qué grupos va a contar.

export function periodoGrupo(reto) {
  return reto.fecha_fin
    ? `${fechaCorta(reto.fecha_inicio)} – ${fechaCorta(reto.fecha_fin)}`
    : `Desde el ${fechaCorta(reto.fecha_inicio)}`
}

export function deportesGrupo(reto) {
  return reto.deportes?.length ? reto.deportes.join(', ') : 'Todos los deportes'
}

export function cuentaEnGrupo({ fecha, deporte }, reto) {
  const desde = reto.fecha_inicio > reto.unido_el ? reto.fecha_inicio : reto.unido_el
  if (fecha < desde) return false
  if (reto.fecha_fin && fecha > reto.fecha_fin) return false
  return !reto.deportes?.length || reto.deportes.includes(deporte)
}

// Km de cada miembro de un grupo, de más a menos. La suma la hace la vista
// `km_por_miembro` en la base de datos.
export function clasificacion(filas, retoId) {
  return filas
    .filter(f => f.reto_id === retoId)
    .map(f => ({ ...f, km: Number(f.km) }))
    .sort((a, b) => b.km - a.km)
}

export function generarCodigo() {
  // Sin 0/O ni 1/I/L, que se confunden al dictarlo.
  const letras = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 6 }, () => letras[Math.floor(Math.random() * letras.length)]).join('')
}
