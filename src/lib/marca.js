// Identidad de marca de Destino Diario: nombre, lema y paleta oficial.
// Los colores que usa la interfaz viven como tokens en src/index.css
// (--k-*); esta paleta es la referencia de la que salen.

export const NOMBRE_APP = 'Destino Diario'

// Lema de marca. De momento no se muestra en ningún sitio; cuando se quiera
// usar, basta con descomentarlo (y el bloque correspondiente en Login.jsx).
// export const LEMA = 'Metas que se alcanzan en equipo'

export const PALETA = {
  bosque: '#0F3B2E', // verde principal: logo, botones, texto de marca
  pino: '#4F7A61',   // verde medio
  salvia: '#A9C5B0', // verde claro: acento en modo oscuro
  arena: '#EDE8DF',  // beige cálido: rellenos y fondos de símbolo
  crema: '#FAF9F6',  // fondo claro
}
