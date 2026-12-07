import { useNavigate } from 'react-router-dom'
import { ScreenHeader } from '@/components/km/ScreenHeader'
import { ListaGrupos, OpcionesNuevoGrupo } from '@/components/km/ListaGrupos'
import { Pantalla, PantallaCargando } from '@/components/km/Pantalla'
import { useUsuarioId } from '@/context/SesionContext'
import { useMisGrupos } from '@/lib/datos'

export default function Grupos() {
    const navigate = useNavigate()
    const { datos: grupos, error, recargar } = useMisGrupos(useUsuarioId())

    if (!grupos) return <PantallaCargando error={error} onReintentar={recargar} />

    return (
        <Pantalla>
            <ScreenHeader
                kicker={grupos.length === 1 ? '1 grupo' : `${grupos.length} grupos`}
                title="Grupos"
            />

            {grupos.length > 0 ? (
                <ListaGrupos grupos={grupos} />
            ) : (
                <p className="text-[15px] leading-relaxed text-k-text2">
                    Cada actividad que registras cuenta en todos tus grupos a la vez, con la meta de cada uno.
                </p>
            )}

            <OpcionesNuevoGrupo onElegir={vista => navigate('/grupos/nuevo', { state: { vista } })} />
        </Pantalla>
    )
}
