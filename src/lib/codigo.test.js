import { describe, expect, it } from 'vitest'
import { codigoCompleto, escribirCodigo } from './codigo'

describe('escribirCodigo', () => {
  it('escribe letra a letra, en mayúsculas, y avanza', () => {
    expect(escribirCodigo('AB', 2, 'c')).toEqual({ codigo: 'ABC', foco: 3 })
  })
  it('sustituye una casilla ya rellena', () => {
    expect(escribirCodigo('ABC', 1, 'BX').codigo).toBe('AXC')
  })
  it('borrar una casilla no mueve las demás', () => {
    expect(escribirCodigo('ABCDEF', 2, '')).toEqual({ codigo: 'AB DEF', foco: 2 })
  })
  it('pega el código entero desde cualquier casilla, aunque traiga espacios', () => {
    expect(escribirCodigo('AB', 2, ' pp6 nvl\n', true)).toEqual({ codigo: 'PP6NVL', foco: 5 })
    expect(escribirCodigo('', 0, 'PP6NVL').codigo).toBe('PP6NVL')
  })
  it('pegar un trozo rellena desde la casilla actual', () => {
    expect(escribirCodigo('AB', 2, 'CD', true)).toEqual({ codigo: 'ABCD', foco: 4 })
  })
})

it('codigoCompleto exige las seis casillas', () => {
  expect(codigoCompleto('PP6NVL')).toBe(true)
  expect(codigoCompleto('AB DEF')).toBe(false)
  expect(codigoCompleto('ABC')).toBe(false)
})
