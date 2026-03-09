import { type PostDTO } from './posts.dto'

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

export const postDTOMapper = (post: PostWithRelations): PostDTO => {
	return {
		id: post.id,
		content: post.content,
		author: post.author,
		likesCount: post._count.likes,
		createdAt: post.createdAt,
	}
}

export const postsDTOMapper = (posts: PostWithRelations[]): PostDTO[] => {
	return posts.map(postDTOMapper)
}
