import { Card } from './Card'
import { RingProgress } from './RingProgress'

// Tarjeta principal de Inicio y de cada grupo: anillo de progreso (si hay
// meta), km en grande y una línea de texto debajo.
export function TarjetaProgreso({ pct, km, unidad, children }) {
  return (
    <Card className="flex items-center gap-5">
      {pct !== null && <RingProgress pct={pct} />}
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[36px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-k-text">{km.toFixed(1)}</span>
          <span className="text-[15px] text-k-text2">{unidad}</span>
        </div>
        <p className="text-[13px] leading-snug text-k-text2">{children}</p>
      </div>
    </Card>
  )
}
