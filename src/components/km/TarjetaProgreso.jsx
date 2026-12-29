import { Card } from './Card'
import { RingProgress } from './RingProgress'

// Cada cifra de Sora ocupa unos 0,62em: con eso, el número se encoge lo justo
// para no salirse de su hueco, por estrecho que sea el móvil.
const tamanoNumero = texto => `min(36px, calc(100cqw / ${(texto.length * 0.62).toFixed(2)}))`

// Tarjeta principal de Inicio y de cada grupo: anillo de progreso (si hay
// meta), km en grande y una línea de texto debajo. Si la unidad no cabe al lado
// del número, baja entera a la línea siguiente.
export function TarjetaProgreso({ pct, km, unidad, children }) {
  const numero = km.toFixed(1)
  return (
    <Card className="flex items-center gap-4 [@media(min-width:360px)]:gap-5">
      {pct !== null && <RingProgress pct={pct} />}
      <div className="flex min-w-0 flex-1 flex-col gap-2 [container-type:inline-size]">
        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
          <span
            className="text-[36px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-k-text"
            style={{ fontSize: tamanoNumero(numero) }}
          >
            {numero}
          </span>
          <span className="whitespace-nowrap text-[15px] text-k-text2">{unidad}</span>
        </div>
        <p className="text-[13px] leading-snug text-k-text2">{children}</p>
      </div>
    </Card>
  )
}
