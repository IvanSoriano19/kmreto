import { useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// Cada pantalla empieza desde arriba, como en una app. Al volver atrás (POP) no
// se toca: el navegador devuelve a la altura en la que se estaba.
export default function ScrollArriba() {
  const { key } = useLocation()
  const tipo = useNavigationType()

  useLayoutEffect(() => {
    if (tipo !== 'POP') window.scrollTo(0, 0)
  }, [key, tipo])

  return null
}
