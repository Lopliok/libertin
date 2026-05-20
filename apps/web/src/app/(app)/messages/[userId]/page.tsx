'use client'

import { use, useState, useEffect, useRef, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { cs } from 'date-fns/locale'
import { api } from '@/lib/api'
import { useAuthStore } from '@/lib/stores/auth.store'
import { getSocket } from '@/lib/socket'

interface Message {
  _id: string
  senderId: string
  recipientId: string
  senderUsername: string
  recipientUsername: string
  encryptedContent: string
  isRead: boolean
  createdAt: string
}

function ConversationContent({ partnerId }: { partnerId: string }) {
  const searchParams = useSearchParams()
  const partnerNameFromUrl = searchParams.get('name') ?? '…'
  const user = useAuthStore((s) => s.user)
  const qc = useQueryClient()
  const [localMessages, setLocalMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const { data: history, isLoading } = useQuery({
    queryKey: ['messages', partnerId],
    queryFn: async () => {
      const res = await api.get<Message[]>(`/messages?conversationWith=${partnerId}`)
      if ('error' in (res as object)) return []
      return (res as Message[]).slice().reverse()
    },
    enabled: !!user,
  })

  useEffect(() => {
    if (history) setLocalMessages(history)
  }, [history])

  useEffect(() => {
    if (!user) return
    const socket = getSocket(user.id)

    const handleNewMessage = (msg: Message) => {
      if (
        (msg.senderId === partnerId && msg.recipientId === user.id) ||
        (msg.senderId === user.id && msg.recipientId === partnerId)
      ) {
        setLocalMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev
          return [...prev, msg]
        })
        qc.invalidateQueries({ queryKey: ['messages', 'inbox'] })
      }
    }

    socket.on('new_message', handleNewMessage)
    return () => { socket.off('new_message', handleNewMessage) }
  }, [user, partnerId, qc])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [localMessages])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim() || sending || !user) return
    setSending(true)
    const body = text.trim()
    setText('')
    const res = await api.post<Message>('/messages', { recipientId: partnerId, content: body })
    if (!('error' in (res as object))) {
      const msg = res as Message
      setLocalMessages((prev) => {
        if (prev.some((m) => m._id === msg._id)) return prev
        return [...prev, msg]
      })
      qc.invalidateQueries({ queryKey: ['messages', 'inbox'] })
    }
    setSending(false)
    inputRef.current?.focus()
  }

  const partnerUsername =
    localMessages.find((m) => m.senderId === partnerId)?.senderUsername ??
    localMessages.find((m) => m.recipientId === partnerId)?.recipientUsername ??
    partnerNameFromUrl

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] max-w-2xl mx-auto">
      <div className="flex items-center gap-3 pb-3 mb-3 border-b border-[var(--color-border)]">
        <Link href="/messages" className="text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors text-sm mr-1">
          ←
        </Link>
        <div className="w-8 h-8 rounded-full bg-[var(--color-accent)] flex items-center justify-center text-white font-bold text-sm">
          {partnerUsername[0]?.toUpperCase()}
        </div>
        <p className="font-semibold text-sm">{partnerUsername}</p>
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col gap-2 pb-2 pr-1">
        {isLoading && (
          <div className="flex items-center justify-center h-full">
            <p className="text-[var(--color-muted)] text-sm">Načítám…</p>
          </div>
        )}
        {!isLoading && localMessages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-[var(--color-muted)] text-sm">Začněte konverzaci posláním zprávy.</p>
          </div>
        )}
        {localMessages.map((msg) => {
          const isMine = msg.senderId === user?.id
          return (
            <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[72%] px-3 py-2 text-sm leading-relaxed ${
                  isMine
                    ? 'bg-[var(--color-accent)] text-white rounded-2xl rounded-br-sm'
                    : 'bg-[var(--color-surface)] text-[var(--color-foreground)] rounded-2xl rounded-bl-sm'
                }`}
              >
                <p>{msg.encryptedContent}</p>
                <p className={`text-[10px] mt-1 text-right ${isMine ? 'text-white/60' : 'text-[var(--color-muted)]'}`}>
                  {format(new Date(msg.createdAt), 'HH:mm', { locale: cs })}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="flex gap-2 pt-3 border-t border-[var(--color-border)]">
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Napište zprávu…"
          className="flex-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-accent)] transition-colors"
        />
        <button
          type="submit"
          disabled={!text.trim() || sending}
          className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 text-white text-sm px-4 py-2.5 rounded-[var(--radius-md)] transition-colors font-medium"
        >
          {sending ? '…' : 'Odeslat'}
        </button>
      </form>
    </div>
  )
}

export default function ConversationPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId: partnerId } = use(params)
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64 text-[var(--color-muted)] text-sm">Načítám…</div>}>
      <ConversationContent partnerId={partnerId} />
    </Suspense>
  )
}
