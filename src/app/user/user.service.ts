import { ERROR_CODE, type QueryParams } from '../../interface'
import { AppError } from '../../middleware'
import { type User } from '../../prisma/client'
import { metaPagination } from '../../utils'

import { usersDTOMapper } from './user.mapper'
import { userRepository } from './user.repository'

export const userService = {
	async create(data: User) {
		return await userRepository.create(data)
	},

	async update(id: string, data: User) {
		const user = await userRepository.findById(id)
		if (!user) {
			return new AppError(ERROR_CODE.NOT_FOUND.code, 'User not found')
		}
		return await userRepository.update(id, data)
	},

	async findAll(query: QueryParams) {
		const [users, totalData] = await Promise.all([
			userRepository.findAll(query),
			userRepository.countAll(query),
		])

		const meta = metaPagination(
			Number(query.page ?? '1'),
			Number(query.perPage ?? '10'),
			users.length,
			totalData,
		)
		return { data: usersDTOMapper(users), meta }
	},

	async findById(id: string) {
		const user = await userRepository.findById(id)
		if (!user) {
			return new AppError(ERROR_CODE.NOT_FOUND.code, 'User not found')
		}
		return user
	},

	async softDelete(id: string) {
		const user = await this.findById(id)
		if (user instanceof AppError) {
			return user
		}
		return await userRepository.softDelete(id)
	},

	async hardDelete(id: string) {
		const user = await this.findById(id)
		if (user instanceof AppError) {
			return user
		}
		return await userRepository.hardDelete(id)
	},

	async restore(id: string) {
		const user = await this.findById(id)
		if (user instanceof AppError) {
			return user
		}
		return await userRepository.restore(id)
	},
}
