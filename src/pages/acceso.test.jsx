import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

const { auth, rpc } = vi.hoisted(() => ({
  auth: { signUp: vi.fn(), signInWithPassword: vi.fn() },
  rpc: vi.fn(),
}))
vi.mock('@/SupabaseClient', () => ({ supabase: { auth, rpc } }))

import Login from './Login'
import NuevoGrupo from './NuevoGrupo'
import Register from './Register'

beforeEach(() => vi.resetAllMocks())
afterEach(cleanup)

const abrir = (pantalla, entrada = '/') => render(
  <MemoryRouter initialEntries={[entrada]}>
    <Routes>
      <Route path="/" element={pantalla} />
      <Route path="/grupos/nuevo" element={<p>nuevo grupo</p>} />
      <Route path="/grupos/:id" element={<p>dentro del grupo</p>} />
    </Routes>
  </MemoryRouter>,
)
const escribir = (campo, value) => fireEvent.change(screen.getByPlaceholderText(campo), { target: { value } })

function registrarse() {
  abrir(<Register />)
  escribir('Tu nombre', 'Ana')
  escribir('Email', 'ana@example.com')
  escribir(/Contraseña/, 'secreta1')
  fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))
}

it('el registro avisa si hay que confirmar el email', async () => {
  auth.signUp.mockResolvedValue({ data: { user: {}, session: null }, error: null })
  registrarse()
  expect(await screen.findByText('Confirma tu email')).toBeTruthy()
  expect(screen.getByText('ana@example.com')).toBeTruthy()
})

it('el registro entra directamente si no hay que confirmar', async () => {
  auth.signUp.mockResolvedValue({ data: { user: {}, session: {} }, error: null })
  registrarse()
  expect(await screen.findByText('nuevo grupo')).toBeTruthy()
})

it('el login no ofrece Google mientras no esté configurado', () => {
  abrir(<Login />)
  expect(screen.queryByText(/Google/)).toBe(null)
})

it('el login distingue un email sin confirmar', async () => {
  auth.signInWithPassword.mockResolvedValue({ error: { code: 'email_not_confirmed' } })
  abrir(<Login />)
  escribir('Email', 'ana@example.com')
  escribir('Contraseña', 'secreta1')
  fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
  expect(await screen.findByText(/Aún no has confirmado tu email/)).toBeTruthy()
})

it('se puede pegar el código de invitación y entrar en el grupo', async () => {
  rpc.mockResolvedValue({ data: 'g1', error: null })
  abrir(<NuevoGrupo />, { pathname: '/', state: { vista: 'unirse' } })
  const casillas = screen.getAllByRole('textbox')
  fireEvent.paste(casillas[0], { clipboardData: { getData: () => 'pp6nvl' } })
  expect(casillas.map(c => c.value).join('')).toBe('PP6NVL')
  fireEvent.click(screen.getByRole('button', { name: 'Unirme' }))
  expect(await screen.findByText('dentro del grupo')).toBeTruthy()
  expect(rpc).toHaveBeenCalledWith('unirse_con_codigo', { codigo: 'PP6NVL' })
})
