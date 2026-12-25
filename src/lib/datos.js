import { supabase } from '@/SupabaseClient'
import { actualizar, invalidar, useDatos } from './cache'
import { borrarFoto, conFotos, subirFoto } from './fotos'
import { clasificacion, generarCodigo } from './grupos'

// Acceso a datos de la app: todas las consultas y escrituras a Supabase pasan
// por aquí. Las lecturas se exponen como hooks con caché (ver cache.js) y cada
// escritura invalida solo las claves a las que afecta.

const clave = {
  perfil: id => `perfil:${id}`,
  actividades: userId => `actividades:${userId}`,
  misGrupos: userId => `misGrupos:${userId}`,
  grupo: id => `grupo:${id}`,
  actividadesEnGrupo: (grupoId, userId) => `grupo:${grupoId}:actividades:${userId}`,
}

const COLUMNAS_ACTIVIDAD = 'id, deporte, distancia_km, fecha, nota, foto_url'

// Supabase devuelve los errores en vez de lanzarlos; así se pueden capturar.
async function ejecutar(consulta) {
  const { data, error } = await consulta
  if (error) throw error
  return data
}

// ── Lecturas ─────────────────────────────────────────────────────────────────

export function usePerfil(userId) {
  return useDatos(userId && clave.perfil(userId), () =>
    ejecutar(supabase.from('profiles').select('id, nombre, objetivo_km').eq('id', userId).maybeSingle()))
}

// Todas las actividades de una persona, de la más reciente a la más antigua.
// Las comparten Inicio, Historial y Perfil.
export function useActividades(userId) {
  return useDatos(userId && clave.actividades(userId), () =>
    ejecutar(supabase.from('actividades').select(COLUMNAS_ACTIVIDAD).eq('user_id', userId)
      .order('fecha', { ascending: false }).order('created_at', { ascending: false })).then(conFotos))
}

// Solo las actividades de una persona que cuentan en un grupo.
export function useActividadesEnGrupo(grupoId, userId) {
  return useDatos(grupoId && userId && clave.actividadesEnGrupo(grupoId, userId), () =>
    ejecutar(supabase.from('actividades_reto').select(COLUMNAS_ACTIVIDAD).eq('reto_id', grupoId).eq('user_id', userId)
      .order('fecha', { ascending: false }).order('created_at', { ascending: false })).then(conFotos))
}

// Mis grupos, ordenados por nombre, con su progreso: mis km, km del grupo,
// miembros y mi puesto.
export function useMisGrupos(userId) {
  return useDatos(userId && clave.misGrupos(userId), () => cargarMisGrupos(userId))
}

async function cargarMisGrupos(userId) {
  const [membresias, filas] = await Promise.all([
    ejecutar(supabase.from('reto_miembros').select('unido_el, retos (*)').eq('user_id', userId)),
    // El RLS solo deja ver los miembros de mis grupos, así que no hace falta
    // esperar a la consulta anterior para filtrar por sus ids.
    ejecutar(supabase.from('km_por_miembro').select('reto_id, user_id, km')),
  ])

  return membresias
    .filter(m => m.retos)
    .map(({ retos: reto, unido_el }) => {
      const orden = clasificacion(filas, reto.id)
      const puesto = orden.findIndex(f => f.user_id === userId)
      return {
        ...reto,
        unido_el,
        miKm: orden[puesto]?.km || 0,
        kmGrupo: orden.reduce((s, f) => s + f.km, 0),
        nMiembros: orden.length,
        miPuesto: puesto + 1,
      }
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

// Un grupo con su clasificación y sus últimos movimientos, o null si no soy
// miembro (el RLS no deja leerlo).
export function useGrupo(grupoId, userId) {
  return useDatos(grupoId && userId && clave.grupo(grupoId), () => cargarGrupo(grupoId, userId))
}

async function cargarGrupo(grupoId, userId) {
  const [reto, filas, ultimas] = await Promise.all([
    ejecutar(supabase.from('retos').select('*, reto_miembros (user_id, profiles (nombre))').eq('id', grupoId).maybeSingle()),
    ejecutar(supabase.from('km_por_miembro').select('reto_id, user_id, unido_el, km').eq('reto_id', grupoId)),
    ejecutar(supabase.from('actividades_reto').select('id, user_id, deporte, distancia_km, created_at, foto_url')
      .eq('reto_id', grupoId).order('created_at', { ascending: false }).limit(5)).then(conFotos),
  ])
  if (!reto || !filas.some(f => f.user_id === userId)) return null

  const { reto_miembros: miembros, ...datosReto } = reto
  const nombres = new Map(miembros.map(m => [m.user_id, m.profiles?.nombre]))
  return {
    reto: datosReto,
    ranking: clasificacion(filas, grupoId).map(f => ({ ...f, nombre: nombres.get(f.user_id) || 'Sin nombre' })),
    recientes: ultimas.map(a => ({ ...a, nombre: nombres.get(a.user_id) })),
  }
}

// ── Escrituras ───────────────────────────────────────────────────────────────

export async function actualizarPerfil(userId, cambios) {
  await ejecutar(supabase.from('profiles').update(cambios).eq('id', userId))
  actualizar(clave.perfil(userId), perfil => ({ ...perfil, ...cambios }))
  // El nombre sale en la clasificación de los grupos.
  if ('nombre' in cambios) invalidar('grupo')
}

// La foto es opcional: si no se puede subir, la actividad se guarda sin ella y
// `fotoPerdida` lo indica para poder avisar.
export async function guardarActividad(userId, { foto, ...actividad }) {
  const foto_url = foto ? await subirFoto(userId, foto) : null
  try {
    await ejecutar(supabase.from('actividades').insert({ ...actividad, user_id: userId, foto_url }))
  } catch (error) {
    if (foto_url) borrarFoto(foto_url)
    throw error
  }
  invalidar(clave.actividades(userId), 'misGrupos', 'grupo')
  return { fotoPerdida: Boolean(foto && !foto_url) }
}

export async function eliminarActividad(userId, { id, foto_url }) {
  // Desaparece de la lista al momento; si falla, se vuelve a cargar tal cual está.
  actualizar(clave.actividades(userId), acts => acts.filter(a => a.id !== id))
  try {
    await ejecutar(supabase.from('actividades').delete().eq('id', id))
    if (foto_url) borrarFoto(foto_url)
  } catch (error) {
    invalidar(clave.actividades(userId))
    throw error
  } finally {
    invalidar('misGrupos', 'grupo')
  }
}

export async function crearGrupo(userId, reglas) {
  // El código es único; si coincide con otro (muy raro), se prueba otro.
  let reto = null
  for (let intento = 0; intento < 3 && !reto; intento++) {
    const { data, error } = await supabase
      .from('retos')
      .insert({ ...reglas, codigo_invitacion: generarCodigo(), creado_por: userId })
      .select('id')
      .single()
    if (error && error.code !== '23505') throw error
    reto = data
  }
  if (!reto) throw new Error('codigo_repetido')

  const { error } = await supabase.from('reto_miembros').insert({ reto_id: reto.id, user_id: userId })
  if (error) throw new Error('grupo_sin_miembro')
  invalidar('misGrupos')
  return reto.id
}

// La búsqueda por código la hace la base de datos: sin ser miembro no se
// pueden leer los grupos.
export async function unirseConCodigo(codigo) {
  const retoId = await ejecutar(supabase.rpc('unirse_con_codigo', { codigo }))
  invalidar('misGrupos', clave.grupo(retoId))
  return retoId
}

export async function actualizarGrupo(grupoId, cambios) {
  await ejecutar(supabase.from('retos').update(cambios).eq('id', grupoId))
  invalidar('misGrupos', clave.grupo(grupoId))
}

export async function eliminarGrupo(grupoId) {
  await ejecutar(supabase.from('retos').delete().eq('id', grupoId))
  invalidar('misGrupos', clave.grupo(grupoId))
}

export async function salirDeGrupo(grupoId, userId) {
  await ejecutar(supabase.from('reto_miembros').delete().eq('reto_id', grupoId).eq('user_id', userId))
  invalidar('misGrupos', clave.grupo(grupoId))
}
