import { type NextFunction, type Request, type Response } from 'express'

import { AppError } from '../../middleware'
import { type RequestWithAccessToken } from '../../middleware/auth-middleware'
import { ResponseHandler } from '../../utils'

import { likesService } from './likes.service'

export const likesController = {
	like: async (req: Request, res: Response, next: NextFunction) => {
		const { postId } = req.params
		const { tokenPayload } = req as RequestWithAccessToken
		const result = await likesService.like(tokenPayload.userId, postId)
		if (result instanceof AppError) {
			next(result)
			return
		}
		ResponseHandler.ok(res, result, 'Post liked successfully')
	},

	unlike: async (req: Request, res: Response, next: NextFunction) => {
		const { postId } = req.params
		const { tokenPayload } = req as RequestWithAccessToken
		const result = await likesService.unlike(tokenPayload.userId, postId)
		if (result instanceof AppError) {
			next(result)
			return
		}
		ResponseHandler.ok(res, null, 'Post unliked successfully')
	},
}
