import { type PostDTO } from '../posts/posts.dto'

import { type TimelineDTO } from './timeline.dto'

interface PostWithRelations {
	id: string
	content: string
	createdAt: Date
	author: {
		id: string
		name: string
		username: string
	}
	_count: {
		likes: number
	}
}

export const timelineDTOMapper = (
	posts: PostWithRelations[],
	limit: number,
): TimelineDTO => {
	const hasMore = posts.length > limit
	const sliced = hasMore ? posts.slice(0, limit) : posts
	const nextCursor = hasMore ? sliced[sliced.length - 1].id : null

	const mappedPosts: PostDTO[] = sliced.map((post) => ({
		id: post.id,
		content: post.content,
		author: post.author,
		likesCount: post._count.likes,
		createdAt: post.createdAt,
	}))

	return { posts: mappedPosts, nextCursor, hasMore }
}
