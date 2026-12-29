import { useRef, useState } from 'react'
import { Camera, X } from 'lucide-react'
import { useAppUI } from '@/context/AppUIContext'
import { useUsuarioId } from '@/context/SesionContext'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetCloseButton } from '@/components/ui/sheet'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { CajaCampos, Filete } from '@/components/km/Card'
import { DEPORTE_ICONOS } from '@/components/icons'
import { DEPORTES, factorDe, kmQueCuentan } from '@/lib/actividades'
import { guardarActividad, useMisGrupos } from '@/lib/datos'
import { desdeISO, hoyISO } from '@/lib/fechas'
import { comprimirFoto } from '@/lib/fotos'
import { cuentaEnGrupo } from '@/lib/grupos'
import { sinTecladoEnPantalla } from '@/lib/teclado'
import { cn } from '@/lib/utils'

const ATAJOS = ['5', '10', '21,1', '42,2']

const enEspanol = n => n.toLocaleString('es-ES', { maximumFractionDigits: 2 })

const fechaLegible = iso => desdeISO(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })

// Lo que ocupa la distancia escrita (cifras de 0,63em; la coma, la mitad), para
// que el número y "km" queden centrados juntos.
const anchoDistancia = dist =>
  `${[...(dist || '0,0')].reduce((ancho, c) => ancho + (/\d/.test(c) ? 0.63 : 0.32), 0.08).toFixed(2)}em`

export default function NuevaActividadSheet() {
  const { sheetOpen, closeSheet, showToast } = useAppUI()
  const yo = useUsuarioId()
  const [deporte, setDeporte] = useState('Correr')
  const [dist, setDist] = useState('')
  const [fecha, setFecha] = useState(hoyISO)
  const [nota, setNota] = useState('')
  const [foto, setFoto] = useState(null)
  const [fotoPreview, setFotoPreview] = useState(null)
  const [preparandoFoto, setPreparandoFoto] = useState(false)
  const [loading, setLoading] = useState(false)
  const distRef = useRef(null)
  // Mis grupos y sus reglas, para avisar de en cuáles va a contar. Suelen
  // estar ya en caché porque los usa Inicio.
  const { datos: misGrupos } = useMisGrupos(sheetOpen ? yo : null)

  const km = parseFloat(String(dist).replace(',', '.'))
  const kmCuentan = kmQueCuentan(km, deporte)
  const distOk = kmCuentan > 0
  const convertida = distOk && factorDe(deporte) !== 1
  const hoy = hoyISO()
  const cuentaEn = (misGrupos || []).filter(g => cuentaEnGrupo({ fecha, deporte }, g)).map(g => g.nombre)

  function quitarFoto() {
    if (fotoPreview) URL.revokeObjectURL(fotoPreview)
    setFoto(null)
    setFotoPreview(null)
  }

  function reset() {
    setDeporte('Correr'); setDist(''); setFecha(hoyISO()); setNota(''); quitarFoto()
  }

  function handleClose(open) {
    if (!open && !loading && !preparandoFoto) { closeSheet(); reset() }
  }

  async function handleFoto(e) {
    const file = e.target.files[0]
    if (!file) return
    setPreparandoFoto(true)
    try {
      const compressed = await comprimirFoto(file)
      setFoto(compressed)
      setFotoPreview(URL.createObjectURL(compressed))
    } catch {
      showToast('No se ha podido usar esa foto')
    } finally {
      setPreparandoFoto(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!distOk) { showToast('Introduce una distancia válida'); return }
    setLoading(true)
    let resultado
    try {
      resultado = await guardarActividad(yo, { deporte, distancia_km: kmCuentan, fecha, nota: nota || null, foto })
    } catch {
      showToast('Error al guardar la actividad')
      return
    } finally {
      setLoading(false)
    }
    closeSheet()
    reset()
    showToast(resultado.fotoPerdida
      ? 'Actividad guardada, pero la foto no se ha podido subir'
      : `Actividad guardada · ${convertida ? enEspanol(kmCuentan) : String(dist).trim()} km`)
  }

  // En móvil y tablet no se abre el teclado solo: taparía media hoja.
  function handleOpenAutoFocus(e) {
    e.preventDefault()
    if (sinTecladoEnPantalla()) distRef.current?.focus()
    else e.currentTarget.focus()
  }

  return (
    <Sheet open={sheetOpen} onOpenChange={handleClose}>
      <SheetContent aria-describedby={undefined} onOpenAutoFocus={handleOpenAutoFocus} className="scroll-pb-28 scroll-pt-16 md:max-w-4xl">
        <SheetHeader>
          <SheetTitle>Añadir actividad</SheetTitle>
          <SheetCloseButton />
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex flex-col">
          {/* En horizontal, dos columnas: distancia y datos a la izquierda, deporte a la derecha */}
          <div className="flex flex-col gap-6 px-5 pb-5 pt-1 md:grid md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-x-8 md:gap-y-4">
          {/* Distancia */}
          <div className="flex flex-col gap-2.5">
            <label className="flex cursor-text items-baseline justify-center gap-1.5 rounded-lg border border-k-sep bg-k-surface px-4 py-1 focus-within:border-k-accent">
              <input
                ref={distRef}
                aria-label="Distancia en kilómetros"
                value={dist}
                onChange={e => setDist(e.target.value)}
                placeholder="0,0"
                inputMode="decimal"
                style={{ width: anchoDistancia(dist) }}
                className={cn(
                  'h-[70px] min-w-0 bg-transparent text-right font-semibold tracking-[-0.04em] text-k-text outline-none tabular-nums placeholder:text-k-text3',
                  dist.length > 5 ? 'text-[40px]' : 'text-[56px]'
                )}
              />
              <span className="text-[22px] text-k-text2">km</span>
            </label>
            <div className="flex flex-wrap justify-center gap-x-1.5 gap-y-2 [@media(min-width:380px)]:gap-x-2">
              {ATAJOS.map(q => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setDist(q)}
                  className="whitespace-nowrap rounded-full border border-k-sep bg-k-surface px-2 py-2 text-[14px] [@media(min-width:380px)]:px-3.5 tabular-nums text-k-text"
                >
                  {q} km
                </button>
              ))}
            </div>
          </div>

          {/* Deporte */}
          <div className="flex flex-col gap-2.5 md:col-start-2 md:row-span-2 md:row-start-1">
            <p className="text-[13px] font-semibold text-k-text2">Deporte</p>
            <div className="grid grid-cols-3 gap-2">
              {DEPORTES.map(d => {
                const Icon = DEPORTE_ICONOS[d]
                const active = deporte === d
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDeporte(d)}
                    className={cn(
                      'relative flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-3.5 text-[12px] font-medium leading-tight [@media(min-width:360px)]:text-[13px] transition-colors',
                      active
                        ? 'border-k-accent bg-k-accent-soft text-k-accent-ink'
                        : 'border-k-sep bg-k-surface text-k-text'
                    )}
                  >
                    <Icon className="h-[26px] w-[26px] text-k-accent-ink" />
                    {d}
                    {factorDe(d) !== 1 && (
                      <span className="absolute right-2 top-1.5 text-[11px] font-semibold tabular-nums text-k-text2">×{enEspanol(factorDe(d))}</span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Fecha · nota · foto */}
          <CajaCampos className="md:col-start-1 md:self-start">
            <label className="flex items-center justify-between px-4 py-3.5">
              <span className="text-[15px] text-k-text">Fecha</span>
              <span className="relative text-[15px] text-k-text2">
                {fecha === hoy ? `Hoy, ${fechaLegible(hoy)}` : fechaLegible(fecha)}
                <input
                  type="date"
                  value={fecha}
                  onChange={e => setFecha(e.target.value)}
                  max={hoy}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </span>
            </label>
            <Filete />
            <Input
              value={nota}
              onChange={e => setNota(e.target.value)}
              placeholder="Nota (opcional)"
              className="h-auto py-3.5"
            />
            <Filete />
            {fotoPreview ? (
              <div className="flex items-center gap-3 px-4 py-3">
                <img src={fotoPreview} alt="" className="h-10 w-10 flex-none rounded-lg object-cover" />
                <span className="flex-1 truncate text-[14px] text-k-text2">Foto añadida</span>
                <button type="button" onClick={quitarFoto} aria-label="Quitar foto" className="-m-2 flex-none p-2 text-k-text3">
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer items-center gap-2.5 px-4 py-3.5">
                <Camera className="h-5 w-5 text-k-accent-ink" strokeWidth={1.6} />
                <span className="text-[15px] text-k-accent-ink">{preparandoFoto ? 'Preparando la foto…' : 'Añadir una foto'}</span>
                <input type="file" accept="image/*" disabled={preparandoFoto} onChange={handleFoto} className="hidden" />
              </label>
            )}
          </CajaCampos>
          </div>

          {/* Siempre a la vista, también con el teclado abierto */}
          <div className="sticky bottom-0 flex flex-col gap-2 border-t border-k-sep bg-k-bg px-5 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-3 md:flex-row md:items-center md:gap-4">
          <Button type="submit" size="lg" disabled={!distOk || loading || preparandoFoto} className="flex-none whitespace-normal leading-tight md:min-w-[300px]">
            {loading ? 'Guardando…' : distOk ? `Guardar ${dist} km de ${deporte.toLowerCase()}` : 'Pon los km para guardar'}
          </Button>
          {(misGrupos || convertida) && (
            <p className="text-[13px] leading-snug text-k-text2">
              {convertida && <><span className="font-medium text-k-text">{enEspanol(km)} km × {enEspanol(factorDe(deporte))} = {enEspanol(kmCuentan)} km.</span> </>}
              {misGrupos && (misGrupos.length === 0
                ? 'Cuenta en tu total personal. Aún no estás en ningún grupo.'
                : cuentaEn.length === 0
                  ? 'Cuenta en tu total personal, pero en ninguno de tus grupos por su deporte o su fecha.'
                  : <>Cuenta en tu total y en <span className="font-medium text-k-text">{cuentaEn.join(', ')}</span>.</>)}
            </p>
          )}
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
