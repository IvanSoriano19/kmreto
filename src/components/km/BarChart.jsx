// Mini gráfica de barras de "Tu actividad" (semana/mes), con los km encima de
// cada barra. Las barras a 0 se pintan en `k-fill` y sin número; el resto, en
// el acento. A partir de 1000 km, sin decimales: no cabrían en el móvil.
export function BarChart({ values, labels }) {
  const max = Math.max(...values, 1)
  return (
    <div className="flex h-[122px] items-end gap-2">
      {values.map((val, i) => (
        <div key={i} className="flex min-w-0 flex-1 flex-col items-center">
          {val > 0 && (
            <div className="mb-1 whitespace-nowrap text-[11px] font-semibold leading-none tabular-nums text-k-text">{val.toFixed(val < 1000 ? 1 : 0)}</div>
          )}
          <div
            className="w-full rounded-t-[5px] rounded-b-[2px]"
            style={{
              height: `${Math.max(Math.round((val / max) * 76), 3)}px`,
              background: val === 0 ? 'var(--k-fill)' : 'var(--k-accent)',
            }}
          />
          <div className="mt-1.5 text-[11px] text-k-text2">{labels[i]}</div>
        </div>
      ))}
    </div>
  )
}
