import { z } from 'zod'

export const GenderEnum = z.enum(['male', 'female', 'non_binary', 'other', 'prefer_not_to_say'])
export const OrientationEnum = z.enum([
  'straight',
  'gay',
  'lesbian',
  'bisexual',
  'pansexual',
  'other',
])
export const InterestEnum = z.enum(['naturism', 'swingers', 'bdsm', 'shibari'])
export const PrivacyEnum = z.enum(['public', 'friends', 'private'])
export const UserRoleEnum = z.enum(['user', 'moderator', 'admin'])
export const UserStatusEnum = z.enum(['pending', 'active', 'banned', 'suspended'])

export const UpdateProfileSchema = z.object({
  displayName: z.string().min(1).max(50).optional(),
  bio: z.string().max(500).optional(),
  gender: GenderEnum.optional(),
  orientation: OrientationEnum.optional(),
  interests: z.array(InterestEnum).max(4).optional(),
  locationCity: z.string().max(100).optional(),
  locationCountry: z.string().length(2).optional(),
  privacyLevel: PrivacyEnum.optional(),
  shareLocation: z.boolean().optional(),
})

export const UserProfileSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  displayName: z.string(),
  bio: z.string().nullable(),
  gender: GenderEnum.nullable(),
  orientation: OrientationEnum.nullable(),
  interests: z.array(InterestEnum),
  avatarUrl: z.string().url().nullable(),
  coverUrl: z.string().url().nullable(),
  locationCity: z.string().nullable(),
  locationCountry: z.string().nullable(),
  privacyLevel: PrivacyEnum,
  lastSeenAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

export const PublicUserSchema = z.object({
  id: z.string().uuid(),
  username: z.string(),
  role: UserRoleEnum,
  isVerified: z.boolean(),
  profile: UserProfileSchema.nullable(),
})

export type UpdateProfileDto = z.infer<typeof UpdateProfileSchema>
export type UserProfile = z.infer<typeof UserProfileSchema>
export type PublicUser = z.infer<typeof PublicUserSchema>
