import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronRight, Settings2 } from 'lucide-react'
import GrupoAjustesSheet from '../components/GrupoAjustesSheet'
import { BarraProgreso } from '@/components/km/BarraProgreso'
import { BotonAtras } from '@/components/km/BotonAtras'
import { Card, ListCard, Kicker } from '@/components/km/Card'
import { ScreenHeader } from '@/components/km/ScreenHeader'
import { FotoActividad } from '@/components/km/FotoActividad'
import { ListRow } from '@/components/km/ListRow'
import { Pantalla, PantallaCargando, PantallaCentrada } from '@/components/km/Pantalla'
import { TarjetaProgreso } from '@/components/km/TarjetaProgreso'
import { Button } from '@/components/ui/button'
import { IconDeporte, IconRanking } from '@/components/icons'
import { useAppUI } from '@/context/AppUIContext'
import { useUsuarioId } from '@/context/SesionContext'
import { porcentaje } from '@/lib/actividades'
import { salirDeGrupo, useGrupo } from '@/lib/datos'
import { fechaCorta, tiempoRelativo } from '@/lib/fechas'
import { deportesGrupo, periodoGrupo } from '@/lib/grupos'
import { cn, iniciales } from '@/lib/utils'

export default function Grupo() {
    const navigate = useNavigate()
    const { id } = useParams()
    const { showToast } = useAppUI()
    const yo = useUsuarioId()
    const { datos: grupo, error, recargar } = useGrupo(id, yo)
    const [ajustesOpen, setAjustesOpen] = useState(false)

    const volverAGrupos = () => navigate('/grupos', { replace: true })

    if (grupo === undefined) return <PantallaCargando error={error} onReintentar={recargar} />

    if (grupo === null) return (
        <PantallaCentrada className="flex flex-col gap-4">
            <h1 className="text-[26px] font-semibold tracking-[-0.03em] text-k-text">No estás en este grupo</h1>
            <p className="text-[15px] leading-relaxed text-k-text2">Puede que ya no exista o que te hayas salido. Pide el código a alguien del grupo para volver a entrar.</p>
            <Button size="lg" className="justify-start" onClick={volverAGrupos}>Ver mis grupos</Button>
        </PantallaCentrada>
    )

    const { reto, ranking, recientes } = grupo
    const esAdmin = reto.creado_por === yo
    const miPos = ranking.findIndex(m => m.user_id === yo)
    const mio = ranking[miPos]
    const lider = ranking[0]
    const kmGrupo = ranking.reduce((s, m) => s + m.km, 0)
    const kmFaltan = Math.max(reto.objetivo_km - mio.km, 0)
    const pctGrupo = porcentaje(kmGrupo, reto.objetivo_grupo_km)
    const cuentoDesde = mio.unido_el > reto.fecha_inicio ? mio.unido_el : null

    async function handleCopiarCodigo() {
        await navigator.clipboard.writeText(reto.codigo_invitacion)
        showToast('Código copiado')
    }

    async function handleSalir() {
        if (!window.confirm(`¿Seguro que quieres salir de "${reto.nombre}"? Tus actividades no se borran y, si vuelves a entrar, te seguirán contando las de antes.`)) return
        try {
            await salirDeGrupo(id, yo)
            showToast('Has salido del grupo')
            volverAGrupos()
        } catch {
            showToast('No se ha podido salir del grupo')
        }
    }

    return (
        <Pantalla>
            <BotonAtras onClick={() => navigate('/grupos')} className="-mb-3">Grupos</BotonAtras>

            <ScreenHeader
                kicker={periodoGrupo(reto)}
                title={reto.nombre}
                action={esAdmin && (
                    <button onClick={() => setAjustesOpen(true)} aria-label="Ajustes del grupo" className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full bg-k-fill text-k-text2">
                        <Settings2 className="h-[18px] w-[18px]" strokeWidth={1.8} />
                    </button>
                )}
            />

            {/* Mi progreso en este grupo */}
            <TarjetaProgreso pct={porcentaje(mio.km, reto.objetivo_km)} km={mio.km} unidad="km">
                {kmFaltan > 0
                    ? <>Te quedan <span className="whitespace-nowrap font-medium text-k-text">{kmFaltan.toFixed(1)} km</span> para los {reto.objetivo_km} por persona.</>
                    : '¡Has cumplido la meta del grupo! 🎉'}
            </TarjetaProgreso>

            {/* Entre todos */}
            <Card className="flex flex-col gap-3 bg-k-accent-soft shadow-none">
                <p className="text-[13px] font-semibold text-k-accent-ink">Entre todos</p>
                <div className="flex flex-wrap items-baseline gap-x-1.5">
                    <span className="text-[30px] font-semibold tracking-[-0.025em] tabular-nums text-k-accent-ink">{kmGrupo.toFixed(1)}</span>
                    <span className="text-sm text-k-text2">
                        {reto.objetivo_grupo_km
                            ? `de ${reto.objetivo_grupo_km} km`
                            : `km entre ${ranking.length} ${ranking.length === 1 ? 'persona' : 'personas'}`}
                    </span>
                </div>
                {reto.objetivo_grupo_km && (
                    <>
                        <BarraProgreso pct={pctGrupo} className="h-[6px] bg-k-surface" />
                        <p className="text-[13px] text-k-text2">
                            {pctGrupo >= 100 ? '¡Meta conjunta conseguida! 🎉' : `${pctGrupo}% de la meta conjunta · ${ranking.length} ${ranking.length === 1 ? 'persona' : 'personas'}`}
                        </p>
                    </>
                )}
            </Card>

            {/* Clasificación */}
            <div className="flex flex-col gap-3">
                <Kicker>Clasificación</Kicker>
                <ListCard>
                    {ranking.map((m, i) => {
                        const esYo = m.user_id === yo
                        return (
                            <div
                                key={m.user_id}
                                onClick={() => navigate(`/historial/${m.user_id}?grupo=${id}`)}
                                className={cn('flex cursor-pointer items-center gap-3 px-4 py-3', i > 0 && 'border-t border-k-sep', esYo && 'bg-k-accent-soft')}
                            >
                                <div className="w-[18px] flex-none text-center text-[13px] font-semibold tabular-nums text-k-text2">{i + 1}</div>
                                <div className={cn(
                                    'flex h-[34px] w-[34px] flex-none items-center justify-center rounded-full text-xs font-semibold',
                                    esYo ? 'border border-k-accent text-k-accent-ink' : 'bg-k-fill text-k-text2'
                                )}>
                                    {iniciales(m.nombre)}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5">
                                        <span className="truncate text-sm font-medium text-k-text">{m.nombre}</span>
                                        {esYo && <span className="text-[11px] font-semibold text-k-accent-ink">tú</span>}
                                    </div>
                                    <BarraProgreso
                                        pct={porcentaje(m.km, reto.objetivo_km)}
                                        className="mt-1.5 h-[3px]"
                                        color={esYo ? 'var(--k-accent)' : 'var(--k-text3)'}
                                    />
                                </div>
                                <div className="flex-none text-right">
                                    <div className="text-sm font-semibold tabular-nums text-k-text">{m.km.toFixed(1)}</div>
                                    <div className="text-[10px] text-k-text2">km</div>
                                </div>
                            </div>
                        )
                    })}
                </ListCard>

                {ranking.length > 1 && (
                    <div className="flex items-start gap-2.5 rounded-lg bg-k-accent-soft p-3.5">
                        <IconRanking className="mt-0.5 h-[18px] w-[18px] flex-none text-k-accent-ink" strokeWidth={1.7} />
                        <p className="min-w-0 text-[13px] leading-relaxed text-k-accent-ink">
                            {miPos === 0
                                ? <>¡Vas primero! Sigue así.</>
                                : <>Vas {miPos + 1}º, a <span className="whitespace-nowrap font-semibold">{(lider.km - mio.km).toFixed(1)} km</span> de {lider.nombre}.</>}
                        </p>
                    </div>
                )}
            </div>

            {/* Últimos movimientos */}
            <div className="flex flex-col gap-3">
                <Kicker>Últimos movimientos</Kicker>
                <ListCard>
                    {recientes.length === 0 ? (
                        <p className="px-4 py-6 text-center text-sm text-k-text3">Aún no hay actividades</p>
                    ) : recientes.map((act, i) => (
                        <div key={act.id} className={cn('flex items-center gap-3 px-4 py-3', i > 0 && 'border-t border-k-sep')}>
                            <div className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-k-fill">
                                <IconDeporte deporte={act.deporte} className="h-[18px] w-[18px] text-k-text2" strokeWidth={1.7} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="text-sm leading-tight text-k-text">
                                    <span className="font-medium">{act.nombre}</span> · {act.deporte}
                                </div>
                                <div className="text-xs text-k-text2">{tiempoRelativo(act.created_at)}</div>
                            </div>
                            <FotoActividad url={act.foto} titulo={`${act.nombre} · ${act.deporte}`} />
                            <div className="flex-none text-sm font-semibold tabular-nums text-k-text">{Number(act.distancia_km).toFixed(1)} km</div>
                        </div>
                    ))}
                </ListCard>
            </div>

            {/* Reglas e invitación */}
            <div className="flex flex-col gap-3">
                <Kicker>El grupo</Kicker>
                <ListCard>
                    <ListRow first>
                        <span className="text-[15px] text-k-text">Meta por persona</span>
                        <span className="text-[15px] tabular-nums text-k-text2">{reto.objetivo_km} km</span>
                    </ListRow>
                    <ListRow>
                        <span className="text-[15px] text-k-text">Cuentan</span>
                        <span className="min-w-0 text-right text-[15px] text-k-text2">{deportesGrupo(reto)}</span>
                    </ListRow>
                    {cuentoDesde && (
                        <ListRow>
                            <span className="text-[15px] text-k-text">Te cuenta desde</span>
                            <span className="text-[15px] text-k-text2">{fechaCorta(cuentoDesde)}</span>
                        </ListRow>
                    )}
                    <ListRow>
                        <div className="flex min-w-0 flex-col gap-0.5">
                            <span className="text-[15px] text-k-text">Código de invitación</span>
                            <span className="text-[19px] font-semibold tracking-[.18em] tabular-nums text-k-text">{reto.codigo_invitacion}</span>
                        </div>
                        <Button size="sm" variant="outline" className="text-k-accent-ink" onClick={handleCopiarCodigo}>Copiar</Button>
                    </ListRow>
                    {!esAdmin && (
                        <ListRow onClick={handleSalir}>
                            <span className="text-[15px] text-k-danger">Salir del grupo</span>
                            <ChevronRight className="h-4 w-4 text-k-text3" strokeWidth={2} />
                        </ListRow>
                    )}
                </ListCard>
            </div>

            {esAdmin && (
                <GrupoAjustesSheet
                    open={ajustesOpen}
                    onOpenChange={setAjustesOpen}
                    reto={reto}
                    onEliminado={volverAGrupos}
                />
            )}
        </Pantalla>
    )
}
