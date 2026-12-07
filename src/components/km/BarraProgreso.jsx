import { cn } from '@/lib/utils'

// Barra horizontal de progreso. `className` fija el alto y el fondo del carril.
export function BarraProgreso({ pct, className, color = 'var(--k-accent)' }) {
  return (
    <div className={cn('h-[4px] overflow-hidden rounded-full bg-k-fill', className)}>
      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}
