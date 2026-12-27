// Iconos de línea de Destino Diario — cero emoji. Monocromos, heredan
// `currentColor`; trazo redondeado de 1,7–1,8 sobre una rejilla de 24.
// Inicio, Grupos (tres personas), Perfil y los deportes siguen el set de
// iconografía de la marca; Historial se mantiene como estaba.

function Svg({ size = 24, className, children, viewBox = '0 0 24 24', ...props }) {
  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  )
}

export function IconHome(props) {
  return (
    <Svg strokeWidth={1.7} {...props}>
      <path d="M4 10.2 12 4l8 6.2V19a1 1 0 0 1-1 1h-4v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5H5a1 1 0 0 1-1-1z" />
    </Svg>
  )
}

export function IconRanking(props) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <path d="M5 19V11M12 19V5M19 19v-6" />
    </Svg>
  )
}

export function IconHistorial(props) {
  return (
    <Svg strokeWidth={1.7} {...props}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.4l3 1.8" />
    </Svg>
  )
}

export function IconPerfil(props) {
  return (
    <Svg strokeWidth={1.7} {...props}>
      <circle cx="12" cy="7.8" r="3.6" />
      <path d="M5 20.4c.8-3.8 3.6-6 7-6s6.2 2.2 7 6" />
    </Svg>
  )
}

export function IconGrupos(props) {
  return (
    <Svg strokeWidth={1.7} {...props}>
      <circle cx="12" cy="7.2" r="2.6" />
      <circle cx="5.4" cy="9" r="2" />
      <circle cx="18.6" cy="9" r="2" />
      <path d="M7.2 18.6c.5-3 2.4-4.8 4.8-4.8s4.3 1.8 4.8 4.8M2.4 17.6c.3-2.3 1.6-3.8 3.6-4M21.6 17.6c-.3-2.3-1.6-3.8-3.6-4" />
    </Svg>
  )
}

export function IconTrail(props) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <path d="M3 18.5 9 10l3.6 4.8 2.6-3.4 5.8 7.1z" />
    </Svg>
  )
}

export function IconCorrer(props) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <circle cx="15.6" cy="4.4" r="2" />
      <path d="M13.6 8 10.8 13.2M13.6 8l2.6 2.8 2.8.2M13.6 8l-3.8.8-1.8 2.6M10.8 13.2l3.4 2.4-.6 4.6M10.8 13.2l-1.8 3.8-3.6 2" />
    </Svg>
  )
}

export function IconCaminar(props) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <circle cx="12.6" cy="4.2" r="2" />
      <path d="M12 7.6 11 13.4M12 7.6l2.4 2.8 2.6.6M12 7.6 9.4 9.8l-.6 2.8M11 13.4l2.6 2.8.6 3.8M11 13.4l-1.4 3.6-2.2 3" />
    </Svg>
  )
}

export function IconBici(props) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <circle cx="5.8" cy="16.4" r="3.6" />
      <circle cx="18.2" cy="16.4" r="3.6" />
      <path d="M5.8 16.4 9.6 9.4H16M9.6 9.4l2.6 7 3.8-7M18.2 16.4 15.4 6.6h2.6M8.2 6.6h2.8M9.6 6.6v2.8" />
    </Svg>
  )
}

export function IconSenderismo(props) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <path d="M6 21V4M6 4.6c2-1.2 4-1.2 6 0s4 1.2 6 0v8.2c-2 1.2-4 1.2-6 0s-4-1.2-6 0" />
    </Svg>
  )
}

export function IconNadar(props) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <circle cx="17.4" cy="9.4" r="2" />
      <path d="M4.4 14.2 9.8 11 7.4 7.4l4.8-1.6M9.8 11l3.6 3.2M3 18.4c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0 3-1.2 4.5 0 3 1.2 4.5 0" />
    </Svg>
  )
}

export function IconBiciEstatica(props) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <circle cx="15.6" cy="14.4" r="3.8" />
      <path d="M4 20.6h16M9.4 20.6 7 7.6M4.8 7.6h4.4M8.2 14.4h7.4M17 10.8 15.8 4.4h3.4" />
    </Svg>
  )
}

export function IconEsqui(props) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <circle cx="15" cy="4.6" r="2" />
      <path d="M12.4 7.8 8.8 11.4l4.4 2.4-1.8 4.4M12.4 7.8l2.8 3.2 3.6.2M3.4 15.6l14 5.2c1.2.4 2.4.2 3.2-.8" />
    </Svg>
  )
}

export function IconOtro(props) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <path d="M12 4v16M5.1 8l13.8 8M18.9 8 5.1 16" />
    </Svg>
  )
}

export function IconCrear(props) {
  return (
    <Svg strokeWidth={1.7} {...props}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  )
}

export function IconUnirse(props) {
  return (
    <Svg strokeWidth={1.7} {...props}>
      <path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1" />
      <path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1" />
    </Svg>
  )
}

export function IconRacha(props) {
  return (
    <Svg strokeWidth={1.7} {...props}>
      <path d="M5 19V11M12 19V5M19 19v-6" />
    </Svg>
  )
}

// Deporte → icono, usado en el feed, historial y el selector de la hoja modal.
export const DEPORTE_ICONOS = {
  Correr: IconCorrer,
  Caminar: IconCaminar,
  Bici: IconBici,
  Trail: IconTrail,
  Senderismo: IconSenderismo,
  Nadar: IconNadar,
  'Bici estática': IconBiciEstatica,
  'Esquí o snow': IconEsqui,
  Otro: IconOtro,
}

export function IconDeporte({ deporte, ...props }) {
  const Icon = DEPORTE_ICONOS[deporte] || IconOtro
  return <Icon {...props} />
}
