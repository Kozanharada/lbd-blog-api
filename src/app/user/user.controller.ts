import { type NextFunction, type Request, type Response } from 'express'

import { AppError } from '../../middleware'
import { ResponseHandler } from '../../utils'

import { userService } from './user.service'

export const userController = {
	create: async (req: Request, res: Response, next: NextFunction) => {
		const { body } = req
		const user = await userService.create(body)
		if (user instanceof AppError) {
			next(user)
			return
		}
		ResponseHandler.created(res, null, 'User created successfully')
	},

	findAll: async (req: Request, res: Response, next: NextFunction) => {
		const { query } = req
		const users = await userService.findAll(query)
		if (users instanceof AppError) {
			next(users)
			return
		}
		ResponseHandler.ok(
			res,
			users?.data,
			'Users fetched successfully',
			users?.meta,
		)
	},

	findById: async (req: Request, res: Response, next: NextFunction) => {
		const { id } = req.params
		const user = await userService.findById(id)
		if (user instanceof AppError) {
			next(user)
			return
		}
		ResponseHandler.ok(res, user, 'User fetched successfully')
	},

	update: async (req: Request, res: Response, next: NextFunction) => {
		const { id } = req.params
		const { body } = req
		const user = await userService.update(id, body)
		if (user instanceof AppError) {
			next(user)
			return
		}
		ResponseHandler.ok(res, null, 'User updated successfully')
	},

	softDelete: async (req: Request, res: Response, next: NextFunction) => {
		const { id } = req.params
		const user = await userService.softDelete(id)
		if (user instanceof AppError) {
			next(user)
			return
		}
		ResponseHandler.ok(res, null, 'User deleted successfully')
	},

	hardDelete: async (req: Request, res: Response, next: NextFunction) => {
		const { id } = req.params
		const user = await userService.hardDelete(id)
		if (user instanceof AppError) {
			next(user)
			return
		}
		ResponseHandler.ok(res, null, 'User deleted successfully')
	},

	restore: async (req: Request, res: Response, next: NextFunction) => {
		const { id } = req.params
		const user = await userService.restore(id)
		if (user instanceof AppError) {
			next(user)
			return
		}
		ResponseHandler.ok(res, null, 'User restored successfully')
	},
}
