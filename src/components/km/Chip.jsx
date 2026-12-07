import { cn } from '@/lib/utils'

// Pastilla seleccionable: filtros del historial y deportes de un grupo.
export function Chip({ activo, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex-none whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium',
        activo ? 'bg-k-accent-soft text-k-accent-ink' : 'border border-k-sep text-k-text2'
      )}
    >
      {children}
    </button>
  )
}
