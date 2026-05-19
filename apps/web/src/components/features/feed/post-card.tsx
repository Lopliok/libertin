'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useAuthStore } from '@/lib/stores/auth.store'

interface Post {
  _id: string
  authorId: string
  authorUsername: string
  content: string
  tags: string[]
  likesCount: number
  commentsCount: number
  likedBy: string[]
  createdAt: string
}

export function PostCard({ post }: { post: Post }) {
  const user = useAuthStore((s) => s.user)
  const qc = useQueryClient()
  const [showComments, setShowComments] = useState(false)
  const isLiked = user ? post.likedBy.includes(user.id) : false
  const isOwn = user?.id === post.authorId

  const likeMutation = useMutation({
    mutationFn: () =>
      isLiked
        ? api.delete(`/feed/posts/${post._id}/like`)
        : api.post(`/feed/posts/${post._id}/like`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['feed'] }),
  })

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/feed/posts/${post._id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['feed'] }),
  })

  const timeAgo = new Intl.RelativeTimeFormat('cs', { numeric: 'auto' }).format(
    Math.round((new Date(post.createdAt).getTime() - Date.now()) / 60000),
    'minute',
  )

  return (
    <article className="bg-[var(--color-surface)] rounded-[var(--radius-md)] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[var(--color-accent)] flex items-center justify-center text-white text-sm font-bold">
            {post.authorUsername[0]?.toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold">{post.authorUsername}</p>
            <p className="text-xs text-[var(--color-muted)]">{timeAgo}</p>
          </div>
        </div>
        {isOwn && (
          <button
            onClick={() => deleteMutation.mutate()}
            className="text-xs text-[var(--color-muted)] hover:text-red-400 transition-colors"
          >
            Smazat
          </button>
        )}
      </div>

      <p className="text-sm leading-relaxed whitespace-pre-wrap">{post.content}</p>

      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {post.tags.map((tag) => (
            <span key={tag} className="text-xs text-[var(--color-accent)] bg-[var(--color-accent)]/10 px-2 py-0.5 rounded-full">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-4 pt-1 border-t border-[var(--color-border)]">
        <button
          onClick={() => likeMutation.mutate()}
          disabled={!user || likeMutation.isPending}
          className={`flex items-center gap-1.5 text-sm transition-colors ${isLiked ? 'text-[var(--color-accent)]' : 'text-[var(--color-muted)] hover:text-[var(--color-accent)]'}`}
        >
          <span>{isLiked ? '♥' : '♡'}</span>
          <span>{post.likesCount}</span>
        </button>
        <button
          onClick={() => setShowComments((v) => !v)}
          className="flex items-center gap-1.5 text-sm text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors"
        >
          <span>💬</span>
          <span>{post.commentsCount}</span>
        </button>
      </div>

      {showComments && <CommentSection postId={post._id} />}
    </article>
  )
}

function CommentSection({ postId }: { postId: string }) {
  const user = useAuthStore((s) => s.user)
  const qc = useQueryClient()
  const [text, setText] = useState('')

  const { data: comments } = useQuery({
    queryKey: ['comments', postId],
    queryFn: async () => {
      const res = await api.get<{ _id: string; authorUsername: string; content: string; createdAt: string }[]>(
        `/feed/posts/${postId}/comments`,
      )
      return 'error' in res ? [] : res
    },
  })

  const addComment = useMutation({
    mutationFn: () => api.post(`/feed/posts/${postId}/comments`, { content: text }),
    onSuccess: () => {
      setText('')
      qc.invalidateQueries({ queryKey: ['comments', postId] })
      qc.invalidateQueries({ queryKey: ['feed'] })
    },
  })

  return (
    <div className="flex flex-col gap-2 pt-2">
      {(comments ?? []).map((c) => (
        <div key={c._id} className="text-sm">
          <span className="font-semibold">{c.authorUsername}: </span>
          <span className="text-[var(--color-muted)]">{c.content}</span>
        </div>
      ))}
      {user && (
        <form
          onSubmit={(e) => { e.preventDefault(); if (text.trim()) addComment.mutate() }}
          className="flex gap-2 mt-1"
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Přidat komentář…"
            className="flex-1 bg-[var(--color-surface-raised)] border border-[var(--color-border)] rounded-sm px-3 py-1.5 text-sm focus:outline-none focus:border-[var(--color-accent)]"
          />
          <button
            type="submit"
            disabled={!text.trim() || addComment.isPending}
            className="bg-[var(--color-accent)] text-white text-sm px-3 py-1.5 rounded-sm disabled:opacity-50"
          >
            Odeslat
          </button>
        </form>
      )}
    </div>
  )
}
