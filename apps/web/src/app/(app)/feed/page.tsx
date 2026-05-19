'use client'

import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useAuthStore } from '@/lib/stores/auth.store'

export default function FeedPage() {
  const token = useAuthStore((s) => s.accessToken)

  const { data, isLoading } = useQuery({
    queryKey: ['feed'],
    queryFn: () => api.get('/feed', token ?? ''),
    enabled: !!token,
  })

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-[var(--color-surface)] rounded-[var(--radius-md)] h-40 animate-pulse" />
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Feed</h1>
      {/* post list rendered here */}
    </div>
  )
}
