import { z } from 'zod'

import { zodErrorMap } from '../../utils'

export const registerSchema = z.object({
	name: z.string({ error: zodErrorMap }),
	username: z
		.string({ error: zodErrorMap })
		.min(3)
		.max(30)
		.regex(
			/^[a-zA-Z0-9_]+$/,
			'Username can only contain letters, numbers, and underscores',
		),
	email: z.email({ error: zodErrorMap }),
	password: z
		.string({ error: zodErrorMap })
		.min(8, 'Password must be at least 8 characters'),
})

export const loginSchema = z.object({
	email: z.email({ error: zodErrorMap }),
	password: z.string({ error: zodErrorMap }),
})

export const refreshSchema = z.object({
	refreshToken: z.string({ error: zodErrorMap }),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type RefreshInput = z.infer<typeof refreshSchema>
