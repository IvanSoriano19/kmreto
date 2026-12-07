import { useNavigate } from 'react-router-dom'
import { IconCrear, IconUnirse } from '@/components/icons'
import { ListCard } from './Card'
import { GrupoFila } from './GrupoFila'
import { ListRowLink } from './ListRow'

// Mis grupos con su progreso (Inicio y Grupos).
export function ListaGrupos({ grupos }) {
  const navigate = useNavigate()
  return (
    <ListCard>
      {grupos.map((g, i) => (
        <GrupoFila key={g.id} grupo={g} first={i === 0} onClick={() => navigate(`/grupos/${g.id}`)} />
      ))}
    </ListCard>
  )
}

// "Crear un grupo" / "Unirme con un código" (Grupos y Nuevo grupo).
export function OpcionesNuevoGrupo({ onElegir, className }) {
  return (
    <ListCard className={className}>
      <ListRowLink icon={IconCrear} title="Crear un grupo" subtitle="Tú pones las reglas y compartes el código" onClick={() => onElegir('crear')} />
      <div className="h-px bg-k-sep" />
      <ListRowLink icon={IconUnirse} title="Unirme con un código" subtitle="Seis caracteres que te pasa el grupo" onClick={() => onElegir('unirse')} />
    </ListCard>
  )
}
