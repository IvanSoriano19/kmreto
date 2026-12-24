import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Card } from '@/components/km/Card'
import { ScreenHeader } from '@/components/km/ScreenHeader'
import { Segmented } from '@/components/km/Segmented'
import { BarChart } from '@/components/km/BarChart'
import { ListaGrupos } from '@/components/km/ListaGrupos'
import { Pantalla, PantallaCargando } from '@/components/km/Pantalla'
import { TarjetaProgreso } from '@/components/km/TarjetaProgreso'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { useAppUI } from '@/context/AppUIContext'
import { useUsuarioId } from '@/context/SesionContext'
import { sinDatos } from '@/lib/cache'
import { useActividades, useMisGrupos, usePerfil } from '@/lib/datos'
import { mesesRecientes, porcentaje, semanaActual, sumaKm } from '@/lib/actividades'
import { iniciales } from '@/lib/utils'

const RANGOS = [{ value: 'semana', label: 'Semana' }, { value: 'mes', label: 'Mes' }]

// Resumen global: todas mis actividades, sin importar en qué grupos cuentan,
// frente a mi meta anual personal. Debajo, mi progreso en cada grupo.
export default function Inicio() {
    const navigate = useNavigate()
    const { openSheet } = useAppUI()
    const yo = useUsuarioId()
    const perfil = usePerfil(yo)
    const actividades = useActividades(yo)
    const grupos = useMisGrupos(yo)
    const [rango, setRango] = useState('semana')

    const pendiente = sinDatos(perfil, actividades, grupos)
    if (pendiente) return <PantallaCargando error={pendiente.error} onReintentar={pendiente.recargar} />

    const year = new Date().getFullYear()
    const acts = actividades.datos
    const kmYear = sumaKm(acts.filter(a => a.fecha >= `${year}-01-01`))
    const meta = perfil.datos?.objetivo_km
    const kmFaltan = meta ? Math.max(meta - kmYear, 0) : 0

    const esSemana = rango === 'semana'
    const grafica = esSemana ? semanaActual(acts) : mesesRecientes(acts)
    const totalGrafica = grafica.vals.reduce((a, b) => a + b, 0)
    const irANuevoGrupo = vista => navigate('/grupos/nuevo', { state: { vista } })

    return (
        <Pantalla className="gap-6">
            <ScreenHeader
                kicker={`Tu ${year}`}
                title="Inicio"
                action={
                    <button onClick={() => navigate('/perfil')} className="h-[38px] w-[38px] flex-none rounded-full">
                        <Avatar className="h-full w-full border border-k-sep bg-k-accent-soft">
                            <AvatarFallback className="bg-transparent text-[13px] font-semibold text-k-accent-ink">
                                {iniciales(perfil.datos?.nombre)}
                            </AvatarFallback>
                        </Avatar>
                    </button>
                }
            />

            {/* Mi progreso global */}
            <TarjetaProgreso pct={meta ? porcentaje(kmYear, meta) : null} km={kmYear} unidad="km este año">
                {!meta ? (
                    <>Sin meta personal. <button onClick={() => navigate('/perfil')} className="font-medium text-k-accent-ink">Ponte una</button></>
                ) : kmFaltan > 0 ? (
                    <>Te quedan <span className="font-medium text-k-text">{kmFaltan.toFixed(1)} km</span> para tus {meta} del año.</>
                ) : '¡Has cumplido tu meta del año! 🎉'}
            </TarjetaProgreso>

            {/* En pantallas grandes ya está arriba en la barra lateral */}
            <Button size="lg" onClick={openSheet} className="md:hidden">
                <Plus className="h-5 w-5" strokeWidth={2.4} />
                Añadir actividad
            </Button>

            {/* Mi actividad */}
            <Card className="flex flex-col gap-3.5">
                <div className="flex items-center justify-between gap-3">
                    <p className="text-[13px] font-semibold text-k-text2">Tu actividad</p>
                    <Segmented value={rango} onChange={setRango} options={RANGOS} />
                </div>
                <BarChart values={grafica.vals} labels={grafica.labels} />
                <div className="h-px bg-k-sep" />
                <div className="flex items-baseline justify-between">
                    <div className="text-[13px] text-k-text2">{esSemana ? 'Esta semana' : 'Últimos 6 meses'}</div>
                    <div className="text-[15px] font-semibold tabular-nums text-k-text">{totalGrafica.toFixed(1)} km</div>
                </div>
            </Card>

            {/* Mis grupos */}
            <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                    <p className="text-[13px] font-semibold text-k-text2">Tus grupos</p>
                    {grupos.datos.length > 0 && (
                        <Button variant="link" size="sm" onClick={() => navigate('/grupos')}>Ver todos</Button>
                    )}
                </div>
                {grupos.datos.length > 0 ? (
                    <ListaGrupos grupos={grupos.datos} />
                ) : (
                    <Card className="flex flex-col gap-3">
                        <p className="text-[15px] leading-relaxed text-k-text2">
                            Aún no estás en ningún grupo. Tus actividades se guardan igual y contarán en los grupos a los que te unas a partir de ese día.
                        </p>
                        <div className="flex flex-col gap-2">
                            <Button className="justify-start" onClick={() => irANuevoGrupo('crear')}>Crear un grupo</Button>
                            <Button variant="outline" className="justify-start" onClick={() => irANuevoGrupo('unirse')}>Unirme con un código</Button>
                        </div>
                    </Card>
                )}
            </div>
        </Pantalla>
    )
}
