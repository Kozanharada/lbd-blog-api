import { ERROR_CODE } from '../../interface'
import { db } from '../../lib/prisma'
import { AppError } from '../../middleware'

import { followDTOMapper } from './follows.mapper'
import { followsRepository } from './follows.repository'

export const followsService = {
	async follow(followerId: string, followingId: string) {
		if (followerId === followingId) {
			return new AppError(
				ERROR_CODE.BAD_REQUEST.code,
				'You cannot follow yourself',
			)
		}

		const targetUser = await db.user.findUnique({
			where: { id: followingId, deletedAt: null },
		})
		if (!targetUser) {
			return new AppError(ERROR_CODE.NOT_FOUND.code, 'User not found')
		}

		const existing = await followsRepository.findExisting(
			followerId,
			followingId,
		)
		if (existing) {
			return followDTOMapper(existing)
		}

		const follow = await followsRepository.create(followerId, followingId)
		return followDTOMapper(follow)
	},

	async unfollow(followerId: string, followingId: string) {
		const existing = await followsRepository.findExisting(
			followerId,
			followingId,
		)
		if (!existing) {
			return new AppError(
				ERROR_CODE.NOT_FOUND.code,
				'Follow relationship not found',
			)
		}

		await followsRepository.delete(followerId, followingId)
	},
}
