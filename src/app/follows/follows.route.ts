import { Router } from 'express'

import { auth, validate } from '../../middleware'
import { catchAsync } from '../../utils'

import { followsController } from './follows.controller'
import { followParamsSchema } from './follows.request'

const route = Router()

route
	.post(
		'/:targetUserId',
		auth('ACCESS'),
		validate(followParamsSchema, 'params'),
		catchAsync(followsController.follow),
	)
	.delete(
		'/:targetUserId',
		auth('ACCESS'),
		validate(followParamsSchema, 'params'),
		catchAsync(followsController.unfollow),
	)

export const followsRoute = route
