import { cn } from '@/lib/utils'

// Cabecera de pantalla: kicker pequeño + título grande de 32px (25px si es
// largo). Aparece en Inicio, Grupos, cada grupo, Historial y Perfil.
export function ScreenHeader({ kicker, title, action, className }) {
  return (
    <div className={cn('flex items-start justify-between gap-3', className)}>
      <div className="flex min-w-0 flex-col gap-0.5">
        {kicker && <div className="text-[13px] font-semibold text-k-text2">{kicker}</div>}
        <div className={cn('font-bold tracking-[-0.02em] text-k-text', title?.length > 24 ? 'text-[25px] leading-[1.15]' : 'text-[32px] leading-[1.1]')}>{title}</div>
      </div>
      {action}
    </div>
  )
}
