import { ChevronLeft } from 'lucide-react'
import { cn } from '@/lib/utils'

export function BotonAtras({ onClick, className, children = 'Atrás' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('flex items-center gap-0.5 self-start text-[15px] text-k-accent-ink', className)}
    >
      <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
      {children}
    </button>
  )
}
