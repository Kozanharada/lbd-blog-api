import { type NextFunction, type Request, type Response } from 'express'

import { AppError } from '../../middleware'
import { ResponseHandler } from '../../utils'

import { authService } from './auth.service'

export const authController = {
	register: async (req: Request, res: Response, next: NextFunction) => {
		const { body } = req
		const result = await authService.register(body)
		if (result instanceof AppError) {
			next(result)
			return
		}
		ResponseHandler.created(res, result, 'Registration successful')
	},

	login: async (req: Request, res: Response, next: NextFunction) => {
		const { body } = req
		const result = await authService.login(body)
		if (result instanceof AppError) {
			next(result)
			return
		}
		ResponseHandler.ok(res, result, 'Login successful')
	},

	refresh: async (req: Request, res: Response, next: NextFunction) => {
		const { body } = req
		const result = await authService.refresh(body)
		if (result instanceof AppError) {
			next(result)
			return
		}
		ResponseHandler.ok(res, result, 'Token refreshed successfully')
	},

	logout: async (_req: Request, res: Response, _next: NextFunction) => {
		ResponseHandler.ok(res, null, 'Logged out successfully')
	},
}
