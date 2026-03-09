import { Router } from 'express'

import { auth, validate } from '../../middleware'
import { catchAsync } from '../../utils'

import { likesController } from './likes.controller'
import { likeParamsSchema } from './likes.request'

const route = Router({ mergeParams: true })

route
	.post(
		'/',
		auth('ACCESS'),
		validate(likeParamsSchema, 'params'),
		catchAsync(likesController.like),
	)
	.delete(
		'/',
		auth('ACCESS'),
		validate(likeParamsSchema, 'params'),
		catchAsync(likesController.unlike),
	)

export const likesRoute = route
