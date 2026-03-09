import {
	type ErrorRequestHandler,
	type NextFunction,
	type Request,
	type Response,
} from 'express'

import { ERROR_CODE, type ApiResponse, type ErrorCode } from '../interface'

export const errorHandler: ErrorRequestHandler = (
	err: AppError | Error,
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	if (err instanceof AppError) {
		const response: ApiResponse<null> = {
			status: 'error',
			error: {
				code: err.code,
				message: err.message,
			},
		}
		return res.status(err.httpStatus).json(response)
	}

	if (
		err instanceof SyntaxError &&
		'status' in err &&
		err.status === 400 &&
		'body' in err
	) {
		const response = {
			status: 'error',
			error: {
				code: ERROR_CODE.BAD_REQUEST.code,
				message: 'Invalid JSON payload passed.',
			},
		}
		return res.status(ERROR_CODE.BAD_REQUEST.httpStatus).json(response)
	}

	console.error(err.stack)
	const response: ApiResponse<null> = {
		status: 'error',
		error: {
			code: ERROR_CODE.INTERNAL_SERVER_ERROR.code,
			message: ERROR_CODE.INTERNAL_SERVER_ERROR.message,
		},
	}
	res.status(ERROR_CODE.INTERNAL_SERVER_ERROR.httpStatus).json(response)
}

export class AppError extends Error {
	public readonly code: ErrorCode
	public readonly httpStatus: number

	constructor(errorCode: ErrorCode, message?: string) {
		super(ERROR_CODE[errorCode].message)
		this.message = message ?? ERROR_CODE[errorCode].message
		this.code = ERROR_CODE[errorCode].code as ErrorCode
		this.httpStatus = ERROR_CODE[errorCode].httpStatus
	}
}

/**
 * Middleware untuk menyembunyikan detail error di production
 */
export const hideErrorDetails = (
	err: any,
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	// Jangan ekspos detail error di production
	if (process.env.NODE_ENV === 'production') {
		delete err.stack

		// Hapus informasi sensitif dari error message
		if (err.message?.includes('ECONNREFUSED')) {
			err.message = 'Database connection error'
		}

		if (err.message?.includes('JWT')) {
			err.message = 'Authentication error'
		}
	}

	next(err)
}
