import { z } from 'zod'

import { zodErrorMap } from '../../utils'

export const createUserSchema = z.object({
	name: z.string({ error: zodErrorMap }),
	email: z.email({ error: zodErrorMap }),
	isActive: z.boolean().optional(),
})
export const updateUserSchema = createUserSchema.partial()

export const userParamsSchema = z.object({
	id: z.string().uuid(),
})

export const getUsersQuerySchema = z.object({
	page: z
		.string()
		.optional()
		.transform((val) => (val ? parseInt(val) : 1)),
	perPage: z
		.string()
		.optional()
		.transform((val) => (val ? parseInt(val) : 10)),
	search: z.string().optional(),
	role: z.enum(['admin', 'user', 'guest']).optional(),
	status: z
		.string()
		.optional()
		.transform((val) => (val ? parseInt(val) : undefined)),
	age: z
		.string()
		.optional()
		.transform((val) => (val ? parseInt(val) : undefined)),
})

export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
export type UserParams = z.infer<typeof userParamsSchema>
export type GetUsersQuery = z.infer<typeof getUsersQuerySchema>
