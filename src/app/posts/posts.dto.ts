export interface PostDTO {
	id: string
	content: string
	author: {
		id: string
		name: string
		username: string
	}
	likesCount: number
	createdAt: Date
}
