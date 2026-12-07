import { cn } from '@/lib/utils'
import { NOMBRE_APP } from '@/lib/marca'

// Símbolo "DD" de Destino Diario: una D cerrada y, detrás, una segunda D
// abierta que la envuelve. Trazo monocromo que hereda `currentColor`.
export function LogoSimbolo({ className, strokeWidth = 3, ...props }) {
  return (
    <svg
      viewBox="0 0 52 40"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M4 4v32h8a16 16 0 0 0 0-32z" />
      <path d="M27 4h5a16 16 0 0 1 0 32h-5" />
    </svg>
  )
}

// Símbolo dentro de su baldosa redondeada (icono de app).
// variante: 'marca' (verde bosque en claro, crema en oscuro), 'arena' y 'pino'
// (colores fijos, igual en los dos temas).
const VARIANTES = {
  marca: 'bg-k-brand text-k-brand-foreground',
  arena: 'bg-[#EDE8DF] text-[#0F3B2E]',
  pino: 'bg-[#4F7A61] text-[#FAF9F6]',
}

export function LogoIcono({ variante = 'marca',className, simboloClassName }) {
  return (
    <div className={cn('flex flex-none items-center justify-center rounded-[28%]', VARIANTES[variante], className)}>
      <LogoSimbolo className={cn('w-[62%]', simboloClassName)} />
    </div>
  )
}

// Logo completo: símbolo + nombre. `apilado` pone "Destino / Diario" en dos líneas.
// Ojo: si textoClassName trae un tamaño (text-[..]), tailwind-merge quita el
// leading por defecto, así que hay que pasar también el leading.
export function Logo({ apilado = false, className, simboloClassName, textoClassName }) {
  const [primera, segunda] = NOMBRE_APP.split(' ')
  return (
    <div className={cn('flex items-center gap-3 text-k-brand-ink', className)}>
      <LogoSimbolo className={cn('h-9 w-auto flex-none', simboloClassName)} />
      <span className={cn('font-bold leading-[0.95] tracking-[-0.03em]', textoClassName)}>
        {apilado ? <>{primera}<br />{segunda}</> : NOMBRE_APP}
      </span>
    </div>
  )
}
