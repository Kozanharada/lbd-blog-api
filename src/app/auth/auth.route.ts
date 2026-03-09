import { Router } from 'express'

import { auth, validate } from '../../middleware'
import { catchAsync } from '../../utils'

import { authController } from './auth.controller'
import { loginSchema, refreshSchema, registerSchema } from './auth.request'

const route = Router()

route
	.post(
		'/register',
		validate(registerSchema, 'body'),
		catchAsync(authController.register),
	)
	.post(
		'/login',
		validate(loginSchema, 'body'),
		catchAsync(authController.login),
	)
	.post(
		'/refresh',
		validate(refreshSchema, 'body'),
		catchAsync(authController.refresh),
	)
	.post('/logout', auth('ACCESS'), catchAsync(authController.logout))

export const authRoute = route
