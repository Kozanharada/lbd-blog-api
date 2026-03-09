import { db } from '../../lib/prisma'

const postSelect = {
	id: true,
	content: true,
	createdAt: true,
	author: {
		select: { id: true, name: true, username: true },
	},
	_count: {
		select: { likes: true },
	},
} as const

export const timelineRepository = {
	async findTimeline(followingIds: string[], limit: number, cursor?: string) {
		return db.post.findMany({
			where: {
				authorId: { in: followingIds },
				deletedAt: null,
			},
			orderBy: { createdAt: 'desc' },
			take: limit + 1,
			...(cursor && {
				cursor: { id: cursor },
				skip: 1,
			}),
			select: postSelect,
		})
	},
}
