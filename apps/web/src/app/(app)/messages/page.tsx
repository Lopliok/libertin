'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { formatDistanceToNow } from 'date-fns'
import { cs } from 'date-fns/locale'
import { api } from '@/lib/api'
import { useAuthStore } from '@/lib/stores/auth.store'

interface ConversationItem {
  partnerId: string
  partnerUsername: string
  lastMessage: {
    _id: string
    senderId: string
    encryptedContent: string
    isRead: boolean
    createdAt: string
  }
  unreadCount: number
}

export default function MessagesPage() {
  const user = useAuthStore((s) => s.user)
  const [searchQuery, setSearchQuery] = useState('')

  const { data: conversations, isLoading } = useQuery({
    queryKey: ['messages', 'inbox'],
    queryFn: async () => {
      const res = await api.get<ConversationItem[]>('/messages/inbox')
      if ('error' in (res as object)) return []
      return res as ConversationItem[]
    },
    enabled: !!user,
    refetchInterval: 15_000,
  })

  const { data: searchResults } = useQuery({
    queryKey: ['search', 'users', searchQuery],
    queryFn: async () => {
      const res = await api.get<{ id: string; username: string }[]>(`/search/users?q=${encodeURIComponent(searchQuery)}`)
      if ('error' in (res as object)) return []
      return res as { id: string; username: string }[]
    },
    enabled: searchQuery.length >= 2,
  })

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-xl font-bold mb-4">Zprávy</h1>

      <div className="relative mb-4">
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Hledat uživatele pro novou zprávu…"
          className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-accent)] transition-colors"
        />
        {searchResults && searchResults.length > 0 && searchQuery.length >= 2 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] shadow-lg z-10 overflow-hidden">
            {searchResults.slice(0, 5).map((u) => (
              <Link
                key={u.id}
                href={`/messages/${u.id}?name=${encodeURIComponent(u.username)}`}
                onClick={() => setSearchQuery('')}
                className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--color-surface-raised)] transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-[var(--color-accent)] flex items-center justify-center text-white text-xs font-bold">
                  {u.username[0]?.toUpperCase()}
                </div>
                <span className="text-sm">{u.username}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {isLoading && (
        <div className="flex flex-col gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-[var(--color-surface)] rounded-[var(--radius-md)] animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && (!conversations || conversations.length === 0) && (
        <p className="text-center text-[var(--color-muted)] py-16 text-sm">
          Žádné konverzace. Vyhledejte uživatele výše a napište jim.
        </p>
      )}

      <div className="flex flex-col gap-1">
        {conversations?.map((conv) => (
          <Link
            key={conv.partnerId}
            href={`/messages/${conv.partnerId}?name=${encodeURIComponent(conv.partnerUsername)}`}
            className="flex items-center gap-3 px-3 py-3 rounded-[var(--radius-md)] hover:bg-[var(--color-surface)] transition-colors group"
          >
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-full bg-[var(--color-accent)] flex items-center justify-center text-white font-bold text-sm">
                {conv.partnerUsername[0]?.toUpperCase()}
              </div>
              {conv.unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[var(--color-accent)] text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                  {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className={`text-sm font-semibold truncate ${conv.unreadCount > 0 ? '' : 'text-[var(--color-muted)]'}`}>
                  {conv.partnerUsername}
                </p>
                <p className="text-xs text-[var(--color-muted)] shrink-0">
                  {formatDistanceToNow(new Date(conv.lastMessage.createdAt), { locale: cs, addSuffix: true })}
                </p>
              </div>
              <p className="text-xs text-[var(--color-muted)] truncate mt-0.5">
                {conv.lastMessage.senderId === user?.id && <span className="text-[var(--color-muted)]">Ty: </span>}
                {conv.lastMessage.encryptedContent}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
