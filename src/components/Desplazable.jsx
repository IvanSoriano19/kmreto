import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// Altura a la que se dejó cada entrada del historial, para volver a ella con "atrás".
const alturas = new Map()

// Zona que se desliza dentro de la app; la página en sí no se mueve nunca. Al
// ir con `key`, cada pantalla estrena la suya y empieza arriba del todo. Mover
// la página con window.scrollTo no basta: Safari en iPad lo ignora si aún
// arrastra el impulso del dedo.
export default function Desplazable({ children }) {
  const { key, pathname } = useLocation()
  const tipo = useNavigationType()
  const zona = useRef(null)

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    zona.current.scrollTop = tipo === 'POP' ? alturas.get(key) ?? 0 : 0
  }, [key, tipo])

  return (
    <div
      key={pathname}
      ref={zona}
      onScroll={e => { if (e.target === e.currentTarget) alturas.set(key, e.currentTarget.scrollTop) }}
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
    >
      {children}
    </div>
  )
}
