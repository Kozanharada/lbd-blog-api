import { type NextFunction, type Request, type Response } from 'express'
import type Joi from 'joi'
import { z } from 'zod'

import { cleanZodErrorMessage, ResponseHandler } from '../utils'
import { cleanJoiErrorMessage } from '../utils/clean-joi-error-message'

type ValidationTarget = 'body' | 'query' | 'params'

export const validate = (
	schema: z.ZodSchema<any> | z.ZodObject<any>,
	target: ValidationTarget = 'body',
) => {
	return async (req: Request, res: Response, next: NextFunction) => {
		try {
			req[target] = await schema.parseAsync(req[target])
			next()
		} catch (error) {
			if (error instanceof z.ZodError) {
				const errorMessage = cleanZodErrorMessage(error)
				ResponseHandler.badRequest(next, errorMessage)
			}
			next(error)
		}
	}
}

export const validateRequest =
	(schema: Joi.ObjectSchema, type: 'params' | 'body' | 'query' = 'body') =>
	(request: Request, response: Response, next: NextFunction) => {
		let error
		if (type === 'params') {
			error = schema.validate(request.params).error
		} else if (type === 'body') {
			error = schema.validate(request.body).error
		} else if (type === 'query') {
			error = schema.validate(request.query).error
		}

		if (error) {
			ResponseHandler.badRequest(next, cleanJoiErrorMessage(error))
			return
		}
		next()
	}
