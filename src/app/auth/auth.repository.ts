import { db } from '../../lib/prisma'

export const authRepository = {
	async findByEmail(email: string) {
		return db.user.findFirst({
			where: { email, deletedAt: null },
		})
	},

	async findByUsername(username: string) {
		return db.user.findFirst({
			where: { username, deletedAt: null },
		})
	},

	async createUser(data: {
		name: string
		username: string
		email: string
		password: string
	}) {
		return db.user.create({
			data: {
				name: data.name,
				username: data.username,
				email: data.email,
				password: data.password,
				isActive: true,
			},
		})
	},
}
