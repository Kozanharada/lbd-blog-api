import { followsRepository } from '../follows/follows.repository'

import { timelineDTOMapper } from './timeline.mapper'
import { timelineRepository } from './timeline.repository'
import { type TimelineQuery } from './timeline.request'

export const timelineService = {
	async getTimeline(userId: string, query: TimelineQuery) {
		const limit = query.limit ?? 20
		const followingIds = await followsRepository.findFollowingIds(userId)

		const authorIds = [...new Set([userId, ...followingIds])]

		const posts = await timelineRepository.findTimeline(authorIds, limit, query.cursor)
		return timelineDTOMapper(posts, limit)
	},
}
