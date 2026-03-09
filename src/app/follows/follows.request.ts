import { z } from 'zod'

export const followParamsSchema = z.object({
	targetUserId: z.string().uuid(),
})

export type FollowParams = z.infer<typeof followParamsSchema>
