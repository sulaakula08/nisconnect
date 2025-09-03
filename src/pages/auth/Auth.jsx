import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../../store/useAppStore'
import './Auth.css'

export default function Auth() {
  const login = useAppStore(s => s.login)
  const signUp = useAppStore(s => s.signUp)
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [handle, setHandle] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [error, setError] = useState('')

  const onSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (mode === 'login') {
      const ok = login(handle)
      if (!ok) return setError('User not found')
      navigate('/')
    } else {
      if (!name.trim() || !handle.trim()) return setError('Fill all fields')
      signUp(name.trim(), handle.trim(), avatarUrl)
      navigate('/')
    }
  }

  const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

  return (
    <main className="auth">
      <div className="visual" />
      <div className="panel">
        <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
        <p className="subtitle">Join NisConnect to follow events and chat with friends.</p>
        <form className="form" onSubmit={onSubmit}>
          {mode === 'signup' && (
            <>
              <label>Name<input value={name} onChange={e => setName(e.target.value)} required /></label>
              <label>Avatar
                <input type="file" accept="image/*" onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    const data = await readFileAsDataUrl(file)
                    setAvatarUrl(String(data))
                  }
                }} />
              </label>
              {avatarUrl && <img src={avatarUrl} alt="avatar preview" style={{ width: 72, height: 72, borderRadius: '50%' }} />}
            </>
          )}
          <label>Handle (username)<input value={handle} onChange={e => setHandle(e.target.value)} required /></label>
          {error && <p className="error">{error}</p>}
          <div className="actions">
            <button className="btn primary" type="submit">{mode === 'login' ? 'Sign in' : 'Sign up'}</button>
            <button className="btn" type="button" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
              {mode === 'login' ? 'Create account' : 'Have an account? Sign in'}
            </button>
          </div>
          <p className="hint">By continuing you agree to our community guidelines.</p>
        </form>
      </div>
    </main>
  )
}


