import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// Contenedor de las pantallas con pestañas (Inicio, Grupos, Historial…): deja
// sitio a la barra inferior en móvil y centra el contenido en escritorio.
export function Pantalla({ className, children }) {
  return (
    <div className="min-h-screen bg-k-bg pb-nav transition-colors md:pb-8">
      <div className={cn('flex flex-col gap-5 px-4 pb-8 pt-8 md:mx-auto md:max-w-2xl md:px-6', className)}>
        {children}
      </div>
    </div>
  )
}

// Pantalla de una sola columna centrada en vertical: acceso, alta, nuevo grupo…
export function PantallaCentrada({ className, children }) {
  return (
    <div className="flex min-h-screen flex-col justify-center bg-k-bg px-6 py-10 transition-colors">
      <div className={cn('mx-auto w-full max-w-sm', className)}>{children}</div>
    </div>
  )
}

// Mientras llegan los datos o, si fallan, con la opción de reintentar.
export function PantallaCargando({ error, onReintentar }) {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-3 bg-k-bg">
      <div className="text-sm text-k-text3">{error ? 'No se han podido cargar los datos' : 'Cargando...'}</div>
      {error && onReintentar && (
        <Button size="sm" variant="outline" onClick={onReintentar}>Reintentar</Button>
      )}
    </div>
  )
}
