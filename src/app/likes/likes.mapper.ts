import { type Like } from '../../prisma/client'

import { type LikeDTO } from './likes.dto'

export const likeDTOMapper = (like: Like): LikeDTO => {
	return {
		id: like.id,
		userId: like.userId,
		postId: like.postId,
		createdAt: like.createdAt,
	}
}
