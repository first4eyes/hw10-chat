import { useRef, useState, type FormEvent } from 'react'
import { messageOf, saveProfile, type User } from './api'

interface Props {
  user: User
  onSaved: (user: User) => void
}

/** Кнопка с логином открывает окно, где можно посмотреть и изменить свой профиль. */
export default function ProfileDialog({ user, onSaved }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [firstName, setFirstName] = useState('')
  const [bio, setBio] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const open = () => {
    setFirstName(user.profile?.first_name ?? '')
    setBio(user.profile?.bio ?? '')
    setError('')
    dialogRef.current?.showModal()
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      onSaved(await saveProfile({ first_name: firstName.trim(), bio: bio.trim() }))
      dialogRef.current?.close()
    } catch (reason) {
      setError(messageOf(reason))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button type="button" className="quiet" title="Открыть профиль" onClick={open}>
        {user.profile?.first_name || user.username}
      </button>
      <dialog ref={dialogRef} aria-label="Профиль">
        <form onSubmit={submit}>
          <h2>Профиль</h2>
          <p>В чате вас видят как {user.username}</p>
          <label>
            Имя
            <input maxLength={100} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          </label>
          <label>
            О себе
            <textarea rows={4} value={bio} onChange={(e) => setBio(e.target.value)} />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? 'Сохраняем…' : 'Сохранить профиль'}</button>
          <button type="button" className="quiet" onClick={() => dialogRef.current?.close()}>Закрыть</button>
        </form>
      </dialog>
    </>
  )
}
