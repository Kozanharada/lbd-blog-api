import { Router } from 'express'

import { validate, validateRequest } from '../../middleware'
import { catchAsync } from '../../utils'

import { userController } from './user.controller'
import {
	createUserSchema,
	getUsersQuerySchema,
	updateUserSchema,
	userParamsSchema,
} from './user.request'

const route = Router()

route
	.post(
		'/',
		validate(createUserSchema, 'body'),
		catchAsync(userController.create),
	)
	.get(
		'/',
		validate(getUsersQuerySchema, 'query'),
		catchAsync(userController.findAll),
	)
	.get(
		'/:id',
		validate(userParamsSchema, 'params'),
		catchAsync(userController.findById),
	)
	.patch(
		'/:id',
		validate(updateUserSchema, 'body'),
		catchAsync(userController.update),
	)
	.patch('/restore/:id', catchAsync(userController.restore))
	.delete('/soft-delete/:id', catchAsync(userController.softDelete))
	.delete('/:id', catchAsync(userController.hardDelete))

export const userRoute = route
