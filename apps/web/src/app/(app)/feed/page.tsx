'use client'

import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useAuthStore } from '@/lib/stores/auth.store'
import { PostCard } from '@/components/features/feed/post-card'
import { CreatePostForm } from '@/components/features/feed/create-post-form'

export default function FeedPage() {
  const user = useAuthStore((s) => s.user)

  const { data: posts, isLoading } = useQuery({
    queryKey: ['feed'],
    queryFn: async () => {
      const res = await api.get<unknown[]>('/feed')
      if ('error' in (res as object)) return []
      return res as unknown[]
    },
    enabled: !!user,
  })

  return (
    <div className="flex flex-col gap-4 max-w-2xl mx-auto">
      <h1 className="text-xl font-bold">Feed</h1>

      {user && <CreatePostForm />}

      {isLoading && (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-[var(--color-surface)] rounded-[var(--radius-md)] h-40 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && posts?.length === 0 && (
        <p className="text-center text-[var(--color-muted)] py-12 text-sm">
          Zatím žádné příspěvky. Buď první!
        </p>
      )}

      {posts?.map((post) => (
        <PostCard key={(post as { _id: string })._id} post={post as Parameters<typeof PostCard>[0]['post']} />
      ))}
    </div>
  )
}
