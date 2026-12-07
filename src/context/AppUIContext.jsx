import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

// Estado de interfaz compartido entre pantallas: la hoja modal de "Nueva
// actividad" (la abre el botón + de la barra de pestañas, así que cualquier
// pantalla debe poder abrirla) y el toast global.
const AppUIContext = createContext(null)

export function AppUIProvider({ children }) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  const openSheet = useCallback(() => setSheetOpen(true), [])
  const closeSheet = useCallback(() => setSheetOpen(false), [])

  const showToast = useCallback((message) => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2200)
  }, [])

  const value = useMemo(
    () => ({ sheetOpen, openSheet, closeSheet, toast, showToast }),
    [sheetOpen, openSheet, closeSheet, toast, showToast],
  )

  return <AppUIContext.Provider value={value}>{children}</AppUIContext.Provider>
}

export function useAppUI() {
  const ctx = useContext(AppUIContext)
  if (!ctx) throw new Error('useAppUI debe usarse dentro de <AppUIProvider>')
  return ctx
}
