'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

export function CreatePostForm() {
  const qc = useQueryClient()
  const [content, setContent] = useState('')
  const [tagsInput, setTagsInput] = useState('')

  const mutation = useMutation({
    mutationFn: () =>
      api.post('/feed/posts', {
        content,
        tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
      }),
    onSuccess: () => {
      setContent('')
      setTagsInput('')
      qc.invalidateQueries({ queryKey: ['feed'] })
    },
  })

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (content.trim()) mutation.mutate() }}
      className="bg-[var(--color-surface)] rounded-[var(--radius-md)] p-4 flex flex-col gap-3"
    >
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Co se děje?"
        rows={3}
        className="w-full bg-[var(--color-surface-raised)] border border-[var(--color-border)] rounded-sm px-3 py-2 text-sm resize-none focus:outline-none focus:border-[var(--color-accent)]"
      />
      <div className="flex items-center gap-3">
        <input
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          placeholder="Tagy (oddělené čárkou)"
          className="flex-1 bg-[var(--color-surface-raised)] border border-[var(--color-border)] rounded-sm px-3 py-1.5 text-sm focus:outline-none focus:border-[var(--color-accent)]"
        />
        <button
          type="submit"
          disabled={!content.trim() || mutation.isPending}
          className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 text-white text-sm font-semibold px-4 py-1.5 rounded-sm transition-colors"
        >
          {mutation.isPending ? 'Odesílám…' : 'Přidat příspěvek'}
        </button>
      </div>
      {mutation.isError && (
        <p className="text-red-400 text-xs">Nepodařilo se odeslat příspěvek.</p>
      )}
    </form>
  )
}
