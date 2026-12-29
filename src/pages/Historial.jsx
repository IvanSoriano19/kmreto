import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { BotonAtras } from '@/components/km/BotonAtras'
import { ListCard } from '@/components/km/Card'
import { Chip } from '@/components/km/Chip'
import { FotoActividad } from '@/components/km/FotoActividad'
import { Pantalla, PantallaCargando } from '@/components/km/Pantalla'
import { ScreenHeader } from '@/components/km/ScreenHeader'
import { IconDeporte } from '@/components/icons'
import { useAppUI } from '@/context/AppUIContext'
import { useUsuarioId } from '@/context/SesionContext'
import { sinDatos } from '@/lib/cache'
import { eliminarActividad, useActividades, useActividadesEnGrupo, useGrupo, usePerfil } from '@/lib/datos'
import { agruparPorMes, detalleConversion, sumaKm } from '@/lib/actividades'
import { diaMes } from '@/lib/fechas'
import { cn } from '@/lib/utils'

const TODOS = 'Todos'

// "24 dic" o "1,5 km × 2,5" pasan enteros a la línea siguiente.
const sinPartir = texto => texto?.replaceAll(' ', '\u00a0')

// Mis actividades o, desde la clasificación de un grupo (?grupo=), las de una
// persona que cuentan en ese grupo.
export default function Historial() {
  const navigate = useNavigate()
  const { showToast } = useAppUI()
  const yo = useUsuarioId()
  const { userId = yo } = useParams()
  const [searchParams] = useSearchParams()
  const grupoId = searchParams.get('grupo')
  const esMio = userId === yo
  const [filtro, setFiltro] = useState(TODOS)

  // Desde un grupo, su nombre y el de la persona ya vienen con el grupo.
  const grupo = useGrupo(grupoId, yo)
  const perfil = usePerfil(!esMio && !grupoId ? userId : null)
  const enGrupo = useActividadesEnGrupo(grupoId, userId)
  const todas = useActividades(grupoId ? null : userId)
  const actividades = grupoId ? enGrupo : todas

  const necesarias = [actividades]
  if (grupoId) necesarias.push(grupo)
  else if (!esMio) necesarias.push(perfil)
  const pendiente = sinDatos(...necesarias)
  if (pendiente) return <PantallaCargando error={pendiente.error} onReintentar={pendiente.recargar} />

  const acts = actividades.datos
  const nombre = grupo.datos?.ranking.find(m => m.user_id === userId)?.nombre ?? perfil.datos?.nombre
  const filtradas = filtro === TODOS ? acts : acts.filter(a => a.deporte === filtro)
  const deportes = [TODOS, ...new Set(acts.map(a => a.deporte))]

  async function handleEliminar(act) {
    if (!window.confirm('¿Eliminar esta actividad?')) return
    try {
      await eliminarActividad(yo, act)
    } catch {
      showToast('No se ha podido eliminar la actividad')
    }
  }

  return (
    <Pantalla className="px-0 md:px-0">
      <div className="flex flex-col gap-1 px-4 md:px-6">
        {!esMio && <BotonAtras onClick={() => navigate(-1)} />}
        <ScreenHeader
          kicker={`${acts.length} ${acts.length === 1 ? 'actividad' : 'actividades'} · ${sumaKm(acts).toFixed(1)} km${grupo.datos ? ` en ${grupo.datos.reto.nombre}` : ''}`}
          title={esMio ? 'Historial' : nombre}
        />
      </div>

      <div className="flex gap-2 overflow-x-auto px-4 md:px-6">
        {deportes.map(d => (
          <Chip key={d} activo={filtro === d} onClick={() => setFiltro(d)}>{d}</Chip>
        ))}
      </div>

      {filtradas.length === 0 ? (
        <div className="px-4 py-10 text-center text-sm text-k-text3 md:px-6">
          No hay actividades {filtro !== TODOS ? `de ${filtro}` : ''}
        </div>
      ) : (
        <div className="flex flex-col gap-[18px]">
          {agruparPorMes(filtradas).map(([mes, delMes]) => (
            <div key={mes} className="flex flex-col gap-2">
              <div className="flex items-center gap-2.5 px-4 md:px-6">
                <p className="whitespace-nowrap text-[13px] font-semibold text-k-text2 first-letter:uppercase">{mes}</p>
                <div className="h-px flex-1 bg-k-sep" />
                <p className="text-xs tabular-nums text-k-text2">{sumaKm(delMes).toFixed(1)} km</p>
              </div>
              <ListCard className="mx-4 md:mx-6">
                {delMes.map((act, i) => (
                  <div key={act.id} className={cn('flex items-center gap-3 px-4 py-3', i > 0 && 'border-t border-k-sep')}>
                    <div className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-[10px] bg-k-fill">
                      <IconDeporte deporte={act.deporte} className="h-[19px] w-[19px] text-k-text" strokeWidth={1.6} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-k-text">{act.deporte}</div>
                      <div className="text-xs text-k-text2">
                        {[sinPartir(detalleConversion(act)), act.nota, sinPartir(diaMes(act.fecha))].filter(Boolean).join(' · ')}
                      </div>
                    </div>
                    <FotoActividad url={act.foto} titulo={`${act.deporte} · ${diaMes(act.fecha)}`} />
                    <div className="flex-none text-sm font-semibold tabular-nums text-k-text">{Number(act.distancia_km).toFixed(1)} km</div>
                    {esMio && (
                      <button onClick={() => handleEliminar(act)} aria-label="Eliminar actividad" className="flex-none p-1 text-k-text3">
                        <Trash2 className="h-4 w-4" strokeWidth={1.7} />
                      </button>
                    )}
                  </div>
                ))}
              </ListCard>
            </div>
          ))}
        </div>
      )}
    </Pantalla>
  )
}
