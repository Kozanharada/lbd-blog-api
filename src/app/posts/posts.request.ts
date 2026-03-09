import { z } from 'zod'

import { zodErrorMap } from '../../utils'

export const createPostSchema = z.object({
	content: z
		.string({ error: zodErrorMap })
		.min(1, 'Post content cannot be empty')
		.max(280, 'Post content cannot exceed 280 characters'),
})

export const postParamsSchema = z.object({
	id: z.string().uuid(),
})

export const getPostsQuerySchema = z.object({
	page: z
		.string()
		.optional()
		.transform((val) => (val ? parseInt(val) : 1)),
	perPage: z
		.string()
		.optional()
		.transform((val) => (val ? parseInt(val) : 10)),
	authorId: z.string().uuid().optional(),
})

export type CreatePostInput = z.infer<typeof createPostSchema>
export type PostParams = z.infer<typeof postParamsSchema>
export type GetPostsQuery = z.infer<typeof getPostsQuerySchema>
