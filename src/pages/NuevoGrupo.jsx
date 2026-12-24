import { useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { BotonAtras } from '@/components/km/BotonAtras'
import { OpcionesNuevoGrupo } from '@/components/km/ListaGrupos'
import { PantallaCentrada } from '@/components/km/Pantalla'
import { ReglasGrupoForm } from '@/components/GrupoAjustesSheet'
import { useUsuarioId } from '@/context/SesionContext'
import { LARGO_CODIGO, codigoCompleto, escribirCodigo } from '@/lib/codigo'
import { crearGrupo, unirseConCodigo } from '@/lib/datos'

function Cabecera({ titulo, children }) {
    return (
        <div className="flex flex-col gap-2">
            <h2 className="text-[26px] font-semibold leading-[1.15] tracking-[-0.03em] text-k-text">{titulo}</h2>
            <p className="text-[15px] leading-relaxed text-k-text2">{children}</p>
        </div>
    )
}

function CrearGrupo({ onBack }) {
    const navigate = useNavigate()
    const yo = useUsuarioId()

    async function crear(reglas) {
        try {
            const id = await crearGrupo(yo, reglas)
            navigate(`/grupos/${id}`, { replace: true })
        } catch (error) {
            return error.message === 'grupo_sin_miembro'
                ? 'El grupo se ha creado, pero no se ha podido añadirte'
                : 'No se ha podido crear el grupo'
        }
    }

    return (
        <>
            <BotonAtras onClick={onBack} />
            <Cabecera titulo="Crear un grupo">Podrás cambiar las reglas más adelante desde los ajustes del grupo.</Cabecera>
            <ReglasGrupoForm submitLabel="Crear y entrar" onSubmit={crear} />
        </>
    )
}

function UnirseGrupo({ onBack }) {
    const navigate = useNavigate()
    const [codigo, setCodigo] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const refs = useRef([])

    function escribir(i, texto, pegado) {
        const siguiente = escribirCodigo(codigo, i, texto, pegado)
        setCodigo(siguiente.codigo)
        refs.current[siguiente.foco]?.focus()
    }

    function handlePaste(i, e) {
        e.preventDefault()
        escribir(i, e.clipboardData.getData('text'), true)
    }

    function handleKeyDown(i, e) {
        if (e.key === 'Backspace' && !codigo[i]?.trim() && i > 0) refs.current[i - 1]?.focus()
    }

    async function handleUnirse(e) {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            const retoId = await unirseConCodigo(codigo)
            navigate(`/grupos/${retoId}`, { replace: true })
        } catch (error) {
            setLoading(false)
            setError(error.message?.includes('codigo_no_encontrado') ? 'Código no encontrado, revísalo' : 'No se ha podido entrar en el grupo')
        }
    }

    return (
        <>
            <BotonAtras onClick={onBack} />
            <Cabecera titulo="Tu código">Pídeselo a alguien del grupo. Tus actividades contarán desde hoy o, si ya estuviste en el grupo, desde que entraste la primera vez.</Cabecera>
            <form onSubmit={handleUnirse} className="flex flex-col gap-4">
                <div className="flex gap-2">
                    {Array.from({ length: LARGO_CODIGO }).map((_, i) => (
                        <input
                            key={i}
                            ref={el => (refs.current[i] = el)}
                            value={codigo[i]?.trim() || ''}
                            onChange={e => escribir(i, e.target.value)}
                            onPaste={e => handlePaste(i, e)}
                            onKeyDown={e => handleKeyDown(i, e)}
                            aria-label={`Carácter ${i + 1} del código`}
                            autoComplete="off"
                            autoCapitalize="characters"
                            className="h-[52px] min-w-0 flex-1 rounded-xl border border-k-sep bg-k-surface text-center text-[22px] font-semibold tabular-nums text-k-text outline-none focus:border-k-accent"
                        />
                    ))}
                </div>
                {error && <p className="text-[13px] text-k-danger">{error}</p>}
                <Button type="submit" size="lg" disabled={loading || !codigoCompleto(codigo)} className="justify-start">
                    {loading ? 'Buscando…' : 'Unirme'}
                </Button>
            </form>
        </>
    )
}

export default function NuevoGrupo() {
    const location = useLocation()
    const navigate = useNavigate()
    const [vista, setVista] = useState(location.state?.vista || 'menu')

    // Si se entró directo a crear o unirse, "Atrás" vuelve a donde se estaba
    // (o a Grupos si se abrió la URL sin historial previo).
    const salir = () => (location.key !== 'default' ? navigate(-1) : navigate('/grupos'))
    const volver = location.state?.vista ? salir : () => setVista('menu')

    return (
        <PantallaCentrada className={vista === 'menu' ? 'flex flex-col gap-6' : 'flex flex-col gap-5'}>
            {vista === 'menu' && (
                <>
                    <BotonAtras onClick={salir} />
                    <div className="flex flex-col gap-2">
                        <h2 className="text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-k-text">Nuevo grupo</h2>
                        <p className="text-[15px] leading-relaxed text-k-text2">Cada actividad que registres contará en todos tus grupos a la vez, con las reglas de cada uno.</p>
                    </div>
                    <OpcionesNuevoGrupo onElegir={setVista} className="border border-k-sep shadow-none dark:shadow-none" />
                </>
            )}
            {vista === 'crear' && <CrearGrupo onBack={volver} />}
            {vista === 'unirse' && <UnirseGrupo onBack={volver} />}
        </PantallaCentrada>
    )
}
