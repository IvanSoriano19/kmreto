import { useEffect, useSyncExternalStore } from 'react'

// Caché en memoria de las consultas a la base de datos.
//
// Cada consulta se guarda con una clave ('perfil:<id>', 'grupo:<id>'…) y las
// pantallas que piden la misma clave comparten el resultado: ir de una pantalla
// a otra no vuelve a consultar. Un dato vale durante FRESCO_MS; pasado ese
// tiempo, o cuando una escritura lo invalida, se sigue mostrando mientras se
// pide de nuevo en segundo plano, así que no vuelve a salir "Cargando…".

const FRESCO_MS = 60_000
const entradas = new Map() // clave → { datos, error, cargadoEn, peticion }
const oyentes = new Set()

const avisar = () => oyentes.forEach(fn => fn())

function suscribir(fn) {
  oyentes.add(fn)
  return () => oyentes.delete(fn)
}

const caducada = entrada => !entrada?.cargadoEn || Date.now() - entrada.cargadoEn > FRESCO_MS

// `prefijos` como 'grupo' abarcan 'grupo' y 'grupo:…', pero no 'grupos'.
const coincide = (clave, prefijos) => prefijos.some(p => clave === p || clave.startsWith(`${p}:`))

// Cambia la identidad de las entradas elegidas para que las pantallas que las
// usan se vuelvan a pintar y, si han caducado, las pidan otra vez.
function tocar(elegir, cambio = {}) {
  for (const [clave, entrada] of entradas) {
    if (elegir(clave, entrada)) entradas.set(clave, { ...entrada, ...cambio })
  }
  avisar()
}

function pedir(clave, cargar) {
  const anterior = entradas.get(clave)
  if (anterior?.peticion) return

  const peticion = cargar()
    .then(datos => ({ datos, error: null }), error => ({ datos: anterior?.datos, error }))
    .then(resultado => {
      // Se descarta si mientras tanto se invalidó o se vació la caché.
      if (entradas.get(clave)?.peticion !== peticion) return
      entradas.set(clave, { ...resultado, cargadoEn: Date.now() })
      avisar()
    })
  entradas.set(clave, { ...anterior, peticion })
}

// Datos de `clave`, cargados con `cargar` si no están o han caducado. Con
// `clave` nula no se carga nada (p. ej. mientras falta un dato previo).
export function useDatos(clave, cargar) {
  const entrada = useSyncExternalStore(suscribir, () => (clave ? entradas.get(clave) : undefined))

  useEffect(() => {
    if (clave && caducada(entradas.get(clave))) pedir(clave, cargar)
  })

  return {
    datos: entrada?.datos,
    error: entrada?.datos === undefined ? entrada?.error : null,
    recargar: () => invalidar(clave),
  }
}

// Marca como caducadas las claves de esos prefijos (todas si no se indica
// ninguno). Las pantallas abiertas que las usan las vuelven a pedir al momento;
// el resto, cuando se abran.
export function invalidar(...prefijos) {
  tocar(clave => !prefijos.length || coincide(clave, prefijos), { cargadoEn: 0, peticion: null })
}

// Cambia en local el dato de una clave ya cargada, sin volver a consultarla.
export function actualizar(clave, cambiar) {
  const entrada = entradas.get(clave)
  if (entrada?.datos === undefined) return
  entradas.set(clave, { ...entrada, datos: cambiar(entrada.datos) })
  avisar()
}

// Al cerrar sesión o cambiar de usuario.
export function vaciar() {
  entradas.clear()
  avisar()
}

// Al volver a la pestaña, las pantallas abiertas renuevan lo que haya caducado.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) tocar((_, entrada) => caducada(entrada) && !entrada.peticion)
})

// La primera de varias consultas que aún no tiene datos (cargando o con error).
export const sinDatos = (...consultas) => consultas.find(c => c.datos === undefined)
