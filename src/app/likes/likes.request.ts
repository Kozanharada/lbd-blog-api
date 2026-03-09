import { z } from 'zod'

export const likeParamsSchema = z.object({
	postId: z.string().uuid(),
})

export type LikeParams = z.infer<typeof likeParamsSchema>
