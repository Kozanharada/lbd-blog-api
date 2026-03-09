import { type QueryParams } from '../../interface'
import { db } from '../../lib/prisma'
import { type User } from '../../prisma/client'
import { queryStatus } from '../../utils'

export const userRepository = {
	async create(data: User) {
		return db.user.create({
			data: {
				name: data.name,
				email: data.email,
				username: data.username,
				password: data.password,
				isActive: data.isActive,
			},
		})
	},

	async findAll(query: QueryParams) {
		return db.user.findMany({
			where: {
				...(query.search && {
					name: {
						contains: query.search,
					},
				}),
				isActive: queryStatus(query.status),
				deletedAt: null,
			},
			skip: (Number(query.page ?? '1') - 1) * Number(query.perPage ?? '10'),
			take: Number(query.perPage ?? '10'),
		})
	},

	async countAll(query: QueryParams) {
		return db.user.count({
			where: {
				...(query.search && {
					name: {
						contains: query.search,
					},
				}),
				isActive: queryStatus(query.status),
				deletedAt: null,
			},
		})
	},

	async findById(id: string) {
		return db.user.findUnique({
			where: {
				id,
				deletedAt: null,
			},
		})
	},

	async update(id: string, data: User) {
		return db.user.update({
			where: {
				id,
			},
			data: {
				name: data.name,
				email: data.email,
				isActive: data.isActive,
			},
		})
	},

	async hardDelete(id: string) {
		return db.user.delete({
			where: {
				id,
			},
		})
	},

	async softDelete(id: string) {
		return db.user.update({
			where: {
				id,
			},
			data: {
				deletedAt: new Date(),
			},
		})
	},

	async restore(id: string) {
		return db.user.update({
			where: {
				id,
			},
			data: {
				deletedAt: null,
			},
		})
	},
}
