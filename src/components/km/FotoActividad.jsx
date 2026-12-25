import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'

// Miniatura de la foto de una actividad; al tocarla se ve en grande.
export function FotoActividad({ url, titulo }) {
  if (!url) return null
  return (
    <Dialog.Root>
      <Dialog.Trigger aria-label={`Ver foto: ${titulo}`} className="flex-none">
        <img src={url} alt="" loading="lazy" className="h-10 w-10 rounded-[10px] bg-k-fill object-cover" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black data-[state=open]:animate-fade-in" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col px-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-[calc(1rem+var(--hueco-arriba))] focus:outline-none"
        >
          <div className="flex flex-none items-center justify-between gap-4 pb-4">
            <Dialog.Title className="truncate text-[15px] font-medium text-white">{titulo}</Dialog.Title>
            <Dialog.Close aria-label="Cerrar" className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-white/15 text-white">
              <X className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </Dialog.Close>
          </div>
          <Dialog.Close asChild>
            <div className="flex min-h-0 flex-1 items-center justify-center">
              <img src={url} alt={titulo} className="max-h-full max-w-full rounded-lg object-contain" />
            </div>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
