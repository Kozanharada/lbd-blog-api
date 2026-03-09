import { z } from 'zod'

export const timelineQuerySchema = z.object({
	cursor: z.string().uuid().optional(),
	limit: z
		.string()
		.optional()
		.transform((val) => (val ? parseInt(val) : 20)),
})

export type TimelineQuery = z.infer<typeof timelineQuerySchema>
