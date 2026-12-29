// Mete la versión de pruebas ya construida dentro de la web que se publica.
// Uso: node preparar-pruebas.mjs <web> <pruebas> <base>
import { cpSync, readFileSync, writeFileSync } from 'node:fs'

const [web, pruebas, base] = process.argv.slice(2)
const basePruebas = `${base}pruebas/`

function sustituir(texto, buscado, nuevo) {
  if (!texto.includes(buscado)) throw new Error(`No se encuentra: ${buscado}`)
  return texto.replace(buscado, () => nuevo)
}

// Se distingue de la app de verdad por el nombre y por una etiqueta fija.
let html = readFileSync(`${pruebas}/index.html`, 'utf8')
html = sustituir(html, '<title>Destino Diario</title>', '<title>Pruebas · Destino Diario</title>')
html = sustituir(html, 'name="apple-mobile-web-app-title" content="Destino Diario"', 'name="apple-mobile-web-app-title" content="DD Pruebas"')
// Recupera la pantalla en la que se recargó (ver 404.html más abajo).
html = sustituir(html, '<head>', `<head>
    <meta name="robots" content="noindex" />
    <script>
      try {
        const ruta = sessionStorage.getItem('rutaPruebas')
        sessionStorage.removeItem('rutaPruebas')
        if (ruta) history.replaceState(null, '', ruta)
      } catch {}
    </script>`)
html = sustituir(html, '</body>', `  <div style="position:fixed;z-index:9999;pointer-events:none;top:calc(env(safe-area-inset-top,0px) + 6px);left:50%;transform:translateX(-50%);padding:3px 10px;border-radius:99px;background:#E9B44C;color:#201600;font:700 11px/1.3 system-ui,sans-serif;letter-spacing:.06em">PRUEBAS</div>
  </body>`)

const manifiesto = JSON.parse(readFileSync(`${pruebas}/manifest.webmanifest`, 'utf8'))
Object.assign(manifiesto, { name: 'Destino Diario · Pruebas', short_name: 'DD Pruebas' })

// Pages usa un único 404.html, el de la app de verdad: desde una ruta de
// pruebas, lleva a la portada de pruebas recordando la pantalla.
const pagina404 = sustituir(readFileSync(`${web}/404.html`, 'utf8'), '<head>', `<head>
    <script>
      if (location.pathname.startsWith('${basePruebas}') && location.pathname !== '${basePruebas}') {
        try { sessionStorage.setItem('rutaPruebas', location.href) } catch {}
        location.replace('${basePruebas}')
      }
    </script>`)

// Se escribe al final: si algo falla antes, la web queda como estaba.
writeFileSync(`${pruebas}/index.html`, html)
writeFileSync(`${pruebas}/manifest.webmanifest`, JSON.stringify(manifiesto, null, 2))
cpSync(pruebas, `${web}/pruebas`, { recursive: true })
writeFileSync(`${web}/404.html`, pagina404)
