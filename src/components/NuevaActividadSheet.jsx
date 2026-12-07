import { useState } from 'react'
import { Camera, X } from 'lucide-react'
import { useAppUI } from '@/context/AppUIContext'
import { useUsuarioId } from '@/context/SesionContext'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetCloseButton } from '@/components/ui/sheet'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { CajaCampos, Filete } from '@/components/km/Card'
import { DEPORTE_ICONOS } from '@/components/icons'
import { DEPORTES } from '@/lib/actividades'
import { guardarActividad, useMisGrupos } from '@/lib/datos'
import { desdeISO, hoyISO } from '@/lib/fechas'
import { cuentaEnGrupo } from '@/lib/grupos'
import { cn } from '@/lib/utils'

const ATAJOS = ['5', '10', '21,1', '42,2']

const fechaLegible = iso => desdeISO(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })

// La librería de compresión solo se descarga la primera vez que se añade una foto.
async function comprimirFoto(file) {
  const { default: imageCompression } = await import('browser-image-compression')
  return imageCompression(file, { maxSizeMB: 0.3, maxWidthOrHeight: 1200, useWebWorker: true })
}

export default function NuevaActividadSheet() {
  const { sheetOpen, closeSheet, showToast } = useAppUI()
  const yo = useUsuarioId()
  const [deporte, setDeporte] = useState('Correr')
  const [dist, setDist] = useState('')
  const [fecha, setFecha] = useState(hoyISO)
  const [nota, setNota] = useState('')
  const [foto, setFoto] = useState(null)
  const [fotoPreview, setFotoPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  // Mis grupos y sus reglas, para avisar de en cuáles va a contar. Suelen
  // estar ya en caché porque los usa Inicio.
  const { datos: misGrupos } = useMisGrupos(sheetOpen ? yo : null)

  const km = parseFloat(String(dist).replace(',', '.'))
  const distOk = km > 0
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
    if (!open && !loading) { closeSheet(); reset() }
  }

  async function handleFoto(e) {
    const file = e.target.files[0]
    if (!file) return
    const compressed = await comprimirFoto(file)
    quitarFoto()
    setFoto(compressed)
    setFotoPreview(URL.createObjectURL(compressed))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!distOk) { showToast('Introduce una distancia válida'); return }
    setLoading(true)
    try {
      await guardarActividad(yo, { deporte, distancia_km: km, fecha, nota: nota || null, foto })
    } catch {
      showToast('Error al guardar la actividad')
      return
    } finally {
      setLoading(false)
    }
    closeSheet()
    reset()
    showToast(`Actividad guardada · ${String(dist).trim()} km`)
  }

  return (
    <Sheet open={sheetOpen} onOpenChange={handleClose}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Nueva actividad</SheetTitle>
          <SheetCloseButton />
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6 px-5 pb-9 pt-1">
          {/* Distancia */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-baseline justify-center gap-1.5">
              <input
                value={dist}
                onChange={e => setDist(e.target.value)}
                placeholder="0,0"
                inputMode="decimal"
                autoFocus
                className="w-[150px] bg-transparent text-right text-[62px] font-semibold tracking-[-0.04em] text-k-text outline-none tabular-nums placeholder:text-k-text3"
              />
              <span className="text-[22px] text-k-text2">km</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {ATAJOS.map(q => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setDist(q)}
                  className="whitespace-nowrap rounded-full border border-k-sep px-3.5 py-1.5 text-[13px] tabular-nums text-k-text"
                >
                  {q} km
                </button>
              ))}
            </div>
          </div>

          {/* Deporte */}
          <div className="flex flex-col gap-2.5">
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
                      'flex flex-col items-center gap-1.5 rounded-2xl border py-3.5 text-[13px] font-medium transition-colors',
                      active
                        ? 'border-k-accent bg-k-accent-soft text-k-accent-ink'
                        : 'border-k-sep bg-transparent text-k-text'
                    )}
                  >
                    <Icon className="h-[26px] w-[26px] text-k-accent-ink" />
                    {d}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Fecha · nota · foto */}
          <CajaCampos>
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
                <button type="button" onClick={quitarFoto} className="flex-none text-k-text3">
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer items-center gap-2.5 px-4 py-3.5">
                <Camera className="h-5 w-5 text-k-accent-ink" strokeWidth={1.6} />
                <span className="text-[15px] text-k-accent-ink">Añadir una foto</span>
                <input type="file" accept="image/*" capture="environment" onChange={handleFoto} className="hidden" />
              </label>
            )}
          </CajaCampos>

          <Button type="submit" size="lg" disabled={!distOk || loading} variant={distOk ? 'default' : 'secondary'} className="justify-start text-left disabled:opacity-100">
            {loading ? 'Guardando…' : distOk ? `Guardar ${dist} km de ${deporte.toLowerCase()}` : 'Guardar'}
          </Button>
          {misGrupos && (
            <p className="-mt-3 text-[13px] leading-snug text-k-text2">
              {misGrupos.length === 0
                ? 'Cuenta en tu total personal. Aún no estás en ningún grupo.'
                : cuentaEn.length === 0
                  ? 'Cuenta en tu total personal, pero en ninguno de tus grupos por su deporte o su fecha.'
                  : <>Cuenta en tu total y en <span className="font-medium text-k-text">{cuentaEn.join(', ')}</span>.</>}
            </p>
          )}
        </form>
      </SheetContent>
    </Sheet>
  )
}
