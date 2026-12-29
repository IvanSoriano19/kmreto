import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../SupabaseClient'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { LogoIcono } from '@/components/brand/Logo'
import { CajaCampos, Filete } from '@/components/km/Card'
import { PantallaCentrada } from '@/components/km/Pantalla'

export default function Register() {
  const navigate = useNavigate()
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [porConfirmar, setPorConfirmar] = useState(false)

  async function handleRegister(e) {
    e.preventDefault()
    if (!nombre.trim()) {
      setError('El nombre es obligatorio')
      return
    }
    setLoading(true)
    setError('')

    // El perfil lo crea un trigger de la base de datos con este nombre.
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { nombre: nombre.trim() } } })
    if (error) { setError(error.message); setLoading(false); return }

    setLoading(false)
    // Sin sesión: Supabase espera a que se confirme el email.
    if (!data.session) { setPorConfirmar(true); return }
    navigate('/grupos/nuevo')
  }

  if (porConfirmar) return (
    <PantallaCentrada className="flex flex-col gap-4">
      <LogoIcono className="h-12 w-12" />
      <h1 className="text-[26px] font-semibold leading-[1.15] tracking-[-0.03em] text-k-text">Confirma tu email</h1>
      <p className="text-[15px] leading-relaxed text-k-text2">
        Te hemos enviado un enlace a <span className="font-medium text-k-text">{email}</span>. Ábrelo para activar tu cuenta y poder entrar. Revisa también la carpeta de spam.
      </p>
      <p className="text-[13px] leading-relaxed text-k-text2">Si ya tenías una cuenta con ese email, no recibirás nada: inicia sesión directamente.</p>
      <Button size="lg" className="justify-start" onClick={() => navigate('/login')}>Ir a iniciar sesión</Button>
    </PantallaCentrada>
  )

  return (
    <PantallaCentrada>
      <div className="mb-8 flex flex-col gap-2.5">
        <LogoIcono className="h-12 w-12" />
        <h1 className="mt-1.5 text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-k-text">Crear cuenta</h1>
        <p className="text-[15px] leading-relaxed text-k-text2">Únete al reto familiar.</p>
      </div>

      <form onSubmit={handleRegister} className="flex flex-col gap-2.5">
        <CajaCampos>
          <Input type="text" placeholder="Tu nombre" autoComplete="name" value={nombre} onChange={e => setNombre(e.target.value)} required />
          <Filete />
          <Input type="email" placeholder="Email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
          <Filete />
          <Input type="password" placeholder="Contraseña" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} required />
        </CajaCampos>
        <p className={`text-[13px] ${error ? 'text-k-danger' : 'text-k-text2'}`}>
          {error || 'La contraseña, de al menos 6 caracteres.'}
        </p>
        <Button type="submit" size="lg" disabled={loading} className="mt-1 justify-start">
          {loading ? 'Creando cuenta…' : 'Crear cuenta'}
        </Button>
      </form>

      <p className="mt-6 text-[13px] text-k-text2">
        ¿Ya tienes cuenta?{' '}
        <button onClick={() => navigate('/login')} className="font-medium text-k-accent-ink">
          Iniciar sesión
        </button>
      </p>
    </PantallaCentrada>
  )
}
