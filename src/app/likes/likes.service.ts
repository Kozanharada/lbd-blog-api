import { ERROR_CODE } from '../../interface'
import { db } from '../../lib/prisma'
import { AppError } from '../../middleware'

import { likeDTOMapper } from './likes.mapper'
import { likesRepository } from './likes.repository'

export const likesService = {
	async like(userId: string, postId: string) {
		const post = await db.post.findUnique({
			where: { id: postId, deletedAt: null },
		})
		if (!post) {
			return new AppError(ERROR_CODE.NOT_FOUND.code, 'Post not found')
		}

		const existing = await likesRepository.findExisting(userId, postId)
		if (existing) {
			return likeDTOMapper(existing)
		}

		const like = await likesRepository.create(userId, postId)
		return likeDTOMapper(like)
	},

	async unlike(userId: string, postId: string) {
		const existing = await likesRepository.findExisting(userId, postId)
		if (!existing) {
			return new AppError(ERROR_CODE.NOT_FOUND.code, 'Like not found')
		}

		await likesRepository.delete(userId, postId)
	},
}
