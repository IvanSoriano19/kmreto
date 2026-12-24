import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { deporteMasFrecuente, mesesRecientes, porcentaje, semanaActual, sumaKm } from './actividades'
import { hoyISO } from './fechas'

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 24, 0, 30)) }) // jueves
afterEach(() => vi.useRealTimers())

it('hoyISO usa la fecha local', () => expect(hoyISO()).toBe('2026-12-24'))

it('sumaKm suma también los números que llegan como texto', () => {
  expect(sumaKm([{ distancia_km: '5.5' }, { distancia_km: 4.5 }])).toBe(10)
})

it('porcentaje no pasa de 100 y sin meta es 0', () => {
  expect(porcentaje(50, 200)).toBe(25)
  expect(porcentaje(300, 200)).toBe(100)
  expect(porcentaje(10, null)).toBe(0)
})

it('semanaActual va de lunes a domingo', () => {
  const acts = [
    { fecha: '2026-12-20', distancia_km: 9 },
    { fecha: '2026-12-21', distancia_km: 3 },
    { fecha: '2026-12-24', distancia_km: 5 },
    { fecha: '2026-12-24', distancia_km: 2 },
  ]
  expect(semanaActual(acts).vals).toEqual([3, 0, 0, 7, 0, 0, 0])
})

it('mesesRecientes acaba en el mes actual', () => {
  const acts = [{ fecha: '2026-10-01', distancia_km: 4 }, { fecha: '2026-12-01', distancia_km: 6 }]
  expect(mesesRecientes(acts, 3).vals).toEqual([4, 0, 6])
})

it('deporteMasFrecuente', () => {
  expect(deporteMasFrecuente([{ deporte: 'Bici' }, { deporte: 'Correr' }, { deporte: 'Correr' }])).toBe('Correr')
  expect(deporteMasFrecuente([])).toBe(null)
})
