import { type PostDTO } from '../posts/posts.dto'

export interface TimelineDTO {
	posts: PostDTO[]
	nextCursor: string | null
	hasMore: boolean
}
