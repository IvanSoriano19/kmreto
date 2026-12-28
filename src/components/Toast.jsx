import { useAppUI } from '@/context/AppUIContext'

// Pastilla oscura centrada (verde bosque de la marca al 94 %, texto crema,
// esquinas totalmente redondeadas).
export default function Toast() {
  const { toast } = useAppUI()
  if (!toast) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-28 z-[90] flex justify-center px-4">
      <div className="animate-toast-in rounded-full bg-[rgba(15,59,46,.94)] dark:bg-[#3A3D3B] px-4 py-2.5 text-[13px] font-medium text-[#FAF9F6] shadow-lg">
        {toast}
      </div>
    </div>
  )
}
