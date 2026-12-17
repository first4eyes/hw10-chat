import { useCallback, useEffect, useRef, useState } from 'react'
import { getFreshToken, messageOf } from './api'

const API_URL = import.meta.env.VITE_API_URL ?? 'https://inai-col3.fishrungames.com'
const CHAT_URL = `${API_URL.replace(/^http/, 'ws')}/chat/`

export interface ChatMessage {
  sender: string
  text: string
  timestamp: number
}

type ServerEvent =
  | { type: 'AUTH_SUCCESS'; payload: { username: string } }
  | { type: 'NEW_MESSAGE'; payload: ChatMessage }

/** Держит соединение с чатом: авторизуется, принимает сообщения, переподключается. */
export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [online, setOnline] = useState(false)
  const [problem, setProblem] = useState('')
  const socketRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    let stopped = false
    let attempt = 0
    let timer: number | undefined

    const retryLater = (reason: string) => {
      if (stopped) return
      setOnline(false)
      const seconds = Math.min(2 ** attempt, 30)
      attempt += 1
      setProblem(`${reason} Повтор через ${seconds} с.`)
      timer = window.setTimeout(connect, seconds * 1000)
    }

    const connect = async () => {
      let token: string
      try {
        token = await getFreshToken()
      } catch (error) {
        retryLater(messageOf(error))
        return
      }
      if (stopped) return

      const socket = new WebSocket(CHAT_URL)
      socketRef.current = socket
      // Первое сообщение обязательно AUTH, иначе сервер закроет соединение
      socket.onopen = () => socket.send(JSON.stringify({ type: 'AUTH', payload: { token } }))
      socket.onmessage = ({ data }) => {
        let event: ServerEvent
        try {
          event = JSON.parse(String(data)) as ServerEvent
        } catch {
          return
        }
        if (event.type === 'AUTH_SUCCESS') {
          attempt = 0
          setOnline(true)
          setProblem('')
        } else if (event.type === 'NEW_MESSAGE') {
          const message = event.payload
          setMessages((old) => [...old, message])
        }
      }
      // onerror не нужен: после ошибки браузер всегда вызывает onclose
      socket.onclose = () => retryLater('Нет связи с чатом.')
    }

    void connect()
    return () => {
      stopped = true
      window.clearTimeout(timer)
      socketRef.current?.close()
    }
  }, [])

  const sendMessage = useCallback((text: string) => {
    const socket = socketRef.current
    if (socket?.readyState !== WebSocket.OPEN) return false
    socket.send(JSON.stringify({ type: 'CHAT_MESSAGE', payload: { text } }))
    return true
  }, [])

  return { messages, online, problem, sendMessage }
}
