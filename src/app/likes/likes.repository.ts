import { db } from '../../lib/prisma'

export const likesRepository = {
	async findExisting(userId: string, postId: string) {
		return db.like.findUnique({
			where: { userId_postId: { userId, postId } },
		})
	},

	async create(userId: string, postId: string) {
		return db.like.create({
			data: { userId, postId },
		})
	},

	async delete(userId: string, postId: string) {
		return db.like.delete({
			where: { userId_postId: { userId, postId } },
		})
	},
}
