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

export const postsRepository = {
	async create(authorId: string, content: string) {
		return db.post.create({
			data: { content, authorId },
			select: postSelect,
		})
	},

	async findAll(page: number, perPage: number, authorId?: string) {
		return db.post.findMany({
			where: {
				deletedAt: null,
				...(authorId && { authorId }),
			},
			orderBy: { createdAt: 'desc' },
			skip: (page - 1) * perPage,
			take: perPage,
			select: postSelect,
		})
	},

	async countAll(authorId?: string) {
		return db.post.count({
			where: {
				deletedAt: null,
				...(authorId && { authorId }),
			},
		})
	},

	async findById(id: string) {
		return db.post.findUnique({
			where: { id, deletedAt: null },
			select: postSelect,
		})
	},

	async findByIdRaw(id: string) {
		return db.post.findUnique({
			where: { id, deletedAt: null },
		})
	},

	async softDelete(id: string) {
		return db.post.update({
			where: { id },
			data: { deletedAt: new Date() },
		})
	},
}
