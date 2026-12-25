// Abierta desde la pantalla de inicio del iPhone o el iPad, iOS pone bajo la
// hora un difuminado que tapa unos 36px de la app y no cuenta en
// env(safe-area-inset-top). La clase activa el hueco --hueco-arriba (index.css).
// `navigator.standalone` solo existe en iOS; en Android no hace falta.
export function marcarInstalada() {
  if (navigator.standalone === true) document.documentElement.classList.add('instalada-ios')
}
