import { type Follow } from '../../prisma/client'

import { type FollowDTO } from './follows.dto'

export const followDTOMapper = (follow: Follow): FollowDTO => {
	return {
		id: follow.id,
		followerId: follow.followerId,
		followingId: follow.followingId,
		createdAt: follow.createdAt,
	}
}
