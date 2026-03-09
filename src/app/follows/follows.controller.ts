import { type NextFunction, type Request, type Response } from 'express'

import { AppError } from '../../middleware'
import { type RequestWithAccessToken } from '../../middleware/auth-middleware'
import { ResponseHandler } from '../../utils'

import { followsService } from './follows.service'

export const followsController = {
	follow: async (req: Request, res: Response, next: NextFunction) => {
		const { targetUserId } = req.params
		const { tokenPayload } = req as RequestWithAccessToken
		const result = await followsService.follow(
			tokenPayload.userId,
			targetUserId,
		)
		if (result instanceof AppError) {
			next(result)
			return
		}
		ResponseHandler.ok(res, result, 'User followed successfully')
	},

	unfollow: async (req: Request, res: Response, next: NextFunction) => {
		const { targetUserId } = req.params
		const { tokenPayload } = req as RequestWithAccessToken
		const result = await followsService.unfollow(
			tokenPayload.userId,
			targetUserId,
		)
		if (result instanceof AppError) {
			next(result)
			return
		}
		ResponseHandler.ok(res, null, 'User unfollowed successfully')
	},
}
