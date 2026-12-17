import { useEffect, useState } from 'react'
import { messageOf, restoreSession, signOut, type User } from './api'
import AuthForm from './AuthForm'
import ChatRoom from './ChatRoom'
import ProfileDialog from './ProfileDialog'

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    restoreSession()
      .then((found) => active && setUser(found))
      .catch((reason: unknown) => active && setError(messageOf(reason)))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  const leave = async () => {
    setError('')
    try {
      await signOut()
      setUser(null)
    } catch (reason) {
      setError(messageOf(reason))
    }
  }

  return (
    <div className="app">
      <header>
        <h1>Перемена</h1>
        {user && <div><ProfileDialog user={user} onSaved={setUser} /> <button type="button" className="quiet" onClick={leave}>Выйти</button></div>}
      </header>
      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p className="center" role="status">Проверяем вход…</p>}
      {!loading && user && <ChatRoom username={user.username} />}
      {!loading && !user && (
        <section className="gate">
          <p>Общий чат для всех. Чтобы читать и писать, нужно войти.</p>
          <AuthForm onSuccess={(next) => { setError(''); setUser(next) }} />
        </section>
      )}
    </div>
  )
}
