import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { supabase } from '@/SupabaseClient'
import { vaciar as vaciarCache } from '@/lib/cache'
import { limpiarRecuperacion, marcarRecuperacion } from '@/lib/recuperacion'

// Sesión de Supabase, leída una sola vez y compartida por toda la app. Las
// pantallas sacan de aquí el usuario en vez de pedírselo al servidor con
// supabase.auth.getUser() cada vez.
//
// undefined = aún no se sabe; null = sin sesión.
const SesionContext = createContext(undefined)

export function SesionProvider({ children }) {
  const [session, setSession] = useState(undefined)
  const usuarioId = useRef()

  useEffect(() => {
    // Al suscribirse llega INITIAL_SESSION con la sesión guardada, así que no
    // hace falta llamar antes a getSession().
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nueva) => {
      if (event === 'PASSWORD_RECOVERY') marcarRecuperacion()
      // Sin sesión no hay recuperación que terminar (cierre de sesión, enlace caducado…).
      if (!nueva) limpiarRecuperacion()
      // Los datos en caché son del usuario anterior.
      if (nueva?.user.id !== usuarioId.current) {
        usuarioId.current = nueva?.user.id
        vaciarCache()
      }
      setSession(nueva)
    })
    return () => subscription.unsubscribe()
  }, [])

  return <SesionContext.Provider value={session}>{children}</SesionContext.Provider>
}

export const useSesion = () => useContext(SesionContext)

// Id del usuario con sesión iniciada. Solo dentro de las rutas privadas.
export const useUsuarioId = () => useSesion()?.user.id
