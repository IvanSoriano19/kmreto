import { describe, expect, it } from 'vitest'
import { clasificacion, cuentaEnGrupo, generarCodigo } from './grupos'
import { codigoCompleto } from './codigo'

describe('cuentaEnGrupo', () => {
  const reto = { fecha_inicio: '2026-01-01', fecha_fin: '2026-12-31', unido_el: '2026-03-10', deportes: ['Correr'] }
  const cuenta = (fecha, deporte = 'Correr', cambios) => cuentaEnGrupo({ fecha, deporte }, { ...reto, ...cambios })

  it('cuenta desde el día en que te uniste, incluido', () => {
    expect(cuenta('2026-03-09')).toBe(false)
    expect(cuenta('2026-03-10')).toBe(true)
  })
  it('no cuenta antes de que empiece el grupo ni después de que termine', () => {
    expect(cuenta('2025-12-31', 'Correr', { unido_el: '2025-12-01' })).toBe(false)
    expect(cuenta('2026-12-31')).toBe(true)
    expect(cuenta('2027-01-01')).toBe(false)
    expect(cuenta('2027-01-01', 'Correr', { fecha_fin: null })).toBe(true)
  })
  it('solo cuentan los deportes marcados; sin marcar, todos', () => {
    expect(cuenta('2026-05-01', 'Bici')).toBe(false)
    expect(cuenta('2026-05-01', 'Bici', { deportes: null })).toBe(true)
    expect(cuenta('2026-05-01', 'Bici', { deportes: [] })).toBe(true)
  })
})

it('clasificacion ordena por km los miembros de un solo grupo', () => {
  const filas = [
    { reto_id: 'a', user_id: 'ana', km: '9.5' },
    { reto_id: 'b', user_id: 'ana', km: '99' },
    { reto_id: 'a', user_id: 'luis', km: '10' },
  ]
  expect(clasificacion(filas, 'a').map(f => [f.user_id, f.km])).toEqual([['luis', 10], ['ana', 9.5]])
})

it('generarCodigo da códigos que se pueden escribir en las casillas', () => {
  for (let i = 0; i < 50; i++) expect(codigoCompleto(generarCodigo())).toBe(true)
})
