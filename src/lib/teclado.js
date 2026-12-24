// El teclado del iPad y del iPhone no encoge la página: se pone encima y tapa
// lo que haya abajo. Se guarda en variables CSS el hueco que queda a la vista
// para que las hojas modales (ui/sheet.jsx) quepan enteras por encima de él.
export function seguirTeclado() {
  const vista = window.visualViewport
  if (!vista) return

  const medir = () => {
    if (vista.scale > 1.01) return // con zoom, el hueco no lo cambia el teclado
    const { style } = document.documentElement
    const tapado = Math.max(window.innerHeight - vista.height - vista.offsetTop, 0)
    style.setProperty('--alto-visible', `${vista.height}px`)
    style.setProperty('--tapado-abajo', `${tapado}px`)
  }
  vista.addEventListener('resize', medir)
  vista.addEventListener('scroll', medir)
  medir()
}

// Con ratón o trackpad se puede poner el cursor en un campo sin que salte un
// teclado en pantalla.
export const sinTecladoEnPantalla = () => window.matchMedia?.('(pointer: fine)').matches ?? false
