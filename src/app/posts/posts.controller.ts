import { type NextFunction, type Request, type Response } from 'express'

import { AppError } from '../../middleware'
import { type RequestWithAccessToken } from '../../middleware/auth-middleware'
import { ResponseHandler } from '../../utils'

import { postsService } from './posts.service'

export const postsController = {
	create: async (req: Request, res: Response, next: NextFunction) => {
		const { body } = req
		const { tokenPayload } = req as RequestWithAccessToken
		const result = await postsService.create(tokenPayload.userId, body)
		if (result instanceof AppError) {
			next(result)
			return
		}
		ResponseHandler.created(res, result, 'Post created successfully')
	},

	findAll: async (req: Request, res: Response, next: NextFunction) => {
		const { query } = req
		const result = await postsService.findAll(query as any)
		if (result instanceof AppError) {
			next(result)
			return
		}
		ResponseHandler.ok(
			res,
			result.data,
			'Posts fetched successfully',
			result.meta,
		)
	},

	findById: async (req: Request, res: Response, next: NextFunction) => {
		const { id } = req.params
		const result = await postsService.findById(id)
		if (result instanceof AppError) {
			next(result)
			return
		}
		ResponseHandler.ok(res, result, 'Post fetched successfully')
	},

	softDelete: async (req: Request, res: Response, next: NextFunction) => {
		const { id } = req.params
		const { tokenPayload } = req as RequestWithAccessToken
		const result = await postsService.softDelete(id, tokenPayload.userId)
		if (result instanceof AppError) {
			next(result)
			return
		}
		ResponseHandler.ok(res, null, 'Post deleted successfully')
	},
}
