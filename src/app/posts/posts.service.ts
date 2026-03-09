import { ERROR_CODE } from '../../interface'
import { AppError } from '../../middleware'
import { metaPagination } from '../../utils'

import { postsDTOMapper, postDTOMapper } from './posts.mapper'
import { postsRepository } from './posts.repository'
import { type CreatePostInput, type GetPostsQuery } from './posts.request'

export const postsService = {
	async create(authorId: string, data: CreatePostInput) {
		const post = await postsRepository.create(authorId, data.content)
		return postDTOMapper(post)
	},

	async findAll(query: GetPostsQuery) {
		const page = query.page ?? 1
		const perPage = query.perPage ?? 10

		const [posts, totalData] = await Promise.all([
			postsRepository.findAll(page, perPage, query.authorId),
			postsRepository.countAll(query.authorId),
		])

		const meta = metaPagination(page, perPage, posts.length, totalData)
		return { data: postsDTOMapper(posts), meta }
	},

	async findById(id: string) {
		const post = await postsRepository.findById(id)
		if (!post) {
			return new AppError(ERROR_CODE.NOT_FOUND.code, 'Post not found')
		}
		return postDTOMapper(post)
	},

	async softDelete(id: string, requesterId: string) {
		const post = await postsRepository.findByIdRaw(id)
		if (!post) {
			return new AppError(ERROR_CODE.NOT_FOUND.code, 'Post not found')
		}
		if (post.authorId !== requesterId) {
			return new AppError(
				ERROR_CODE.FORBIDDEN.code,
				'You are not allowed to delete this post',
			)
		}
		return await postsRepository.softDelete(id)
	},
}
