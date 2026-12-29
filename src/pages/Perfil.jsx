import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { supabase } from '../SupabaseClient'
import CambiarContrasenaSheet from '../components/CambiarContrasenaSheet'
import { ListCard } from '@/components/km/Card'
import { ScreenHeader } from '@/components/km/ScreenHeader'
import { StatRow } from '@/components/km/StatTile'
import { Segmented } from '@/components/km/Segmented'
import { Pantalla, PantallaCargando } from '@/components/km/Pantalla'
import { useTema } from '../ThemeContext'
import { useAppUI } from '@/context/AppUIContext'
import { useUsuarioId } from '@/context/SesionContext'
import { sinDatos } from '@/lib/cache'
import { actualizarPerfil, useActividades, useMisGrupos, usePerfil } from '@/lib/datos'
import { deporteMasFrecuente, sumaKm } from '@/lib/actividades'

const TEMAS = [{ value: 'claro', label: 'Claro' }, { value: 'oscuro', label: 'Oscuro' }]

export default function Perfil() {
    const yo = useUsuarioId()
    const perfil = usePerfil(yo)
    const actividades = useActividades(yo)
    const grupos = useMisGrupos(yo)

    const pendiente = sinDatos(perfil, actividades, grupos)
    if (pendiente) return <PantallaCargando error={pendiente.error} onReintentar={pendiente.recargar} />

    const acts = actividades.datos
    const nGrupos = grupos.datos.length

    return (
        <Pantalla>
            <ScreenHeader
                kicker={nGrupos === 1 ? 'En 1 grupo' : `En ${nGrupos} grupos`}
                title={perfil.datos?.nombre || 'Perfil'}
            />

            <StatRow stats={[
                { value: sumaKm(acts).toFixed(1), label: 'km totales' },
                { value: acts.length, label: acts.length === 1 ? 'actividad' : 'actividades' },
                { value: deporteMasFrecuente(acts) || '—', label: 'más frecuente' },
            ]} />

            {/* Con key, el formulario se reinicia si el perfil cambia desde otro sitio */}
            <AjustesPerfil key={perfil.datos?.id} perfil={perfil.datos} userId={yo} />

            <button onClick={() => supabase.auth.signOut()} className="py-2 text-center text-sm text-k-danger">
                Cerrar sesión
            </button>
        </Pantalla>
    )
}

function AjustesPerfil({ perfil, userId }) {
    const { showToast } = useAppUI()
    const { tema, setTema } = useTema()
    const [nombre, setNombre] = useState(perfil?.nombre || '')
    const [objetivo, setObjetivo] = useState(perfil?.objetivo_km ? String(perfil.objetivo_km) : '')
    const [contrasenaOpen, setContrasenaOpen] = useState(false)

    async function guardar(cambios, mensaje, deshacer) {
        try {
            await actualizarPerfil(userId, cambios)
            showToast(mensaje)
        } catch {
            deshacer()
            showToast('No se han podido guardar los cambios')
        }
    }

    function handleGuardarNombre() {
        const limpio = nombre.trim()
        const deshacer = () => setNombre(perfil?.nombre || '')
        if (!limpio || limpio === perfil?.nombre) { deshacer(); return }
        guardar({ nombre: limpio }, 'Nombre actualizado', deshacer)
    }

    // Meta anual personal, independiente de los grupos. Vacía = sin meta.
    function handleGuardarObjetivo() {
        const nueva = objetivo ? parseInt(objetivo, 10) : null
        const deshacer = () => setObjetivo(perfil?.objetivo_km ? String(perfil.objetivo_km) : '')
        if (nueva === (perfil?.objetivo_km ?? null)) return
        if (nueva !== null && !(nueva > 0)) { deshacer(); return }
        guardar({ objetivo_km: nueva }, nueva ? 'Meta actualizada' : 'Meta quitada', deshacer)
    }

    return (
        <>
            <ListCard>
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <span className="flex-none text-[15px] text-k-text">Tu nombre</span>
                    <input
                        value={nombre}
                        onChange={e => setNombre(e.target.value)}
                        onBlur={handleGuardarNombre}
                        className="min-w-0 max-w-[280px] flex-1 rounded-lg bg-k-fill px-2.5 py-1.5 text-right text-sm font-medium text-k-text outline-none"
                    />
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-k-sep px-4 py-3">
                    <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-[15px] text-k-text">Mi meta anual</span>
                        <span className="text-xs text-k-text2">Tuya, aparte de la de cada grupo</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <input
                            type="number"
                            inputMode="numeric"
                            min="1"
                            placeholder="—"
                            value={objetivo}
                            onChange={e => setObjetivo(e.target.value)}
                            onBlur={handleGuardarObjetivo}
                            className="w-24 rounded-lg bg-k-fill px-2 py-1.5 text-right text-sm font-semibold tabular-nums text-k-text outline-none placeholder:text-k-text3"
                        />
                        <span className="text-[13px] text-k-text2">km</span>
                    </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-k-sep px-4 py-3">
                    <span className="text-[15px] text-k-text">Apariencia</span>
                    <Segmented value={tema} onChange={setTema} options={TEMAS} />
                </div>

                <div onClick={() => setContrasenaOpen(true)} className="flex cursor-pointer items-center justify-between gap-3 border-t border-k-sep px-4 py-3">
                    <span className="text-[15px] text-k-text">Cambiar contraseña</span>
                    <ChevronRight className="h-4 w-4 text-k-text3" strokeWidth={2} />
                </div>
            </ListCard>

            <CambiarContrasenaSheet open={contrasenaOpen} onOpenChange={setContrasenaOpen} />
        </>
    )
}
