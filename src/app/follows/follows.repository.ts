import { db } from '../../lib/prisma'

export const followsRepository = {
	async findExisting(followerId: string, followingId: string) {
		return db.follow.findUnique({
			where: { followerId_followingId: { followerId, followingId } },
		})
	},

	async create(followerId: string, followingId: string) {
		return db.follow.create({
			data: { followerId, followingId },
		})
	},

	async delete(followerId: string, followingId: string) {
		return db.follow.delete({
			where: { followerId_followingId: { followerId, followingId } },
		})
	},

	async findFollowingIds(followerId: string): Promise<string[]> {
		const follows = await db.follow.findMany({
			where: { followerId },
			select: { followingId: true },
		})
		return follows.map((f) => f.followingId)
	},
}
