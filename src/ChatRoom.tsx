import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useChat } from './useChat'

const timeFormat = new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit' })

export default function ChatRoom({ username }: { username: string }) {
  const { messages, online, problem, sendMessage } = useChat()
  const [text, setText] = useState('')
  const listRef = useRef<HTMLOListElement>(null)

  // Прокручиваем к последнему сообщению
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (text.trim() && sendMessage(text.trim())) setText('')
  }

  return (
    <section className="chat">
      <p className={online ? 'state online' : 'state'} role="status">
        {online ? 'Вы в чате' : problem || 'Подключаемся…'}
      </p>
      <ol ref={listRef}>
        {messages.length === 0 && online && <li className="empty">Сообщений ещё нет. Начните разговор.</li>}
        {messages.map((message, index) => (
          <li key={index} className={message.sender === username ? 'mine' : ''}>
            {message.sender !== username && <b>{message.sender}</b>}
            <span>{message.text}</span>
            <time>{timeFormat.format(message.timestamp)}</time>
          </li>
        ))}
      </ol>
      <form onSubmit={submit}>
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Сообщение" aria-label="Сообщение" />
        <button type="submit" disabled={!online || !text.trim()}>Отправить</button>
      </form>
    </section>
  )
}
