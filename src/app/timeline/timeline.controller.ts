import { type NextFunction, type Request, type Response } from 'express'

import { type RequestWithAccessToken } from '../../middleware/auth-middleware'
import { ResponseHandler } from '../../utils'

import { timelineService } from './timeline.service'

export const timelineController = {
	getTimeline: async (req: Request, res: Response, next: NextFunction) => {
		const { query } = req
		const { tokenPayload } = req as RequestWithAccessToken
		const result = await timelineService.getTimeline(
			tokenPayload.userId,
			query as any,
		)
		ResponseHandler.ok(res, result, 'Timeline fetched successfully')
	},
}
