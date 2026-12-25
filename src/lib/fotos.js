import { supabase } from '@/SupabaseClient'

// Fotos de las actividades. El almacén es privado: la actividad guarda la ruta
// de su foto y para enseñarla se pide un enlace temporal.

const DURACION_S = 24 * 60 * 60
const MARGEN_MS = 60 * 60 * 1000
const enlaces = new Map() // ruta → { url, caduca }

const almacen = () => supabase.storage.from('fotos-actividades')

// La librería de compresión solo se descarga la primera vez que se añade una
// foto. Al volver a crear la imagen se pierde también dónde se hizo.
export async function comprimirFoto(archivo) {
  const { default: comprimir } = await import('browser-image-compression')
  return comprimir(archivo, { maxSizeMB: 0.3, maxWidthOrHeight: 1200, fileType: 'image/jpeg', useWebWorker: false })
}

// Devuelve la ruta de la foto, o null si no se ha podido subir.
export async function subirFoto(userId, foto) {
  const ruta = `${userId}/${Date.now()}.jpg`
  const { error } = await almacen().upload(ruta, foto, { contentType: 'image/jpeg' })
  return error ? null : ruta
}

// Si falla, la foto se queda guardada pero ya no se ve en ningún sitio.
export async function borrarFoto(ruta) {
  enlaces.delete(ruta)
  await almacen().remove([ruta])
}

// Añade a cada actividad `foto`, el enlace para verla (null si no tiene). Los
// enlaces se reutilizan para no descargar otra vez la misma foto.
export async function conFotos(actividades) {
  const vale = ruta => enlaces.get(ruta)?.caduca > Date.now() + MARGEN_MS
  const faltan = actividades.map(a => a.foto_url).filter(ruta => ruta && !vale(ruta))
  if (faltan.length) {
    const { data } = await almacen().createSignedUrls(faltan, DURACION_S)
    for (const { path, signedUrl } of data || []) {
      if (signedUrl) enlaces.set(path, { url: signedUrl, caduca: Date.now() + DURACION_S * 1000 })
    }
  }
  return actividades.map(a => ({ ...a, foto: enlaces.get(a.foto_url)?.url ?? null }))
}
