import { Router } from 'express'

import { auth, validate } from '../../middleware'
import { catchAsync } from '../../utils'

import { postsController } from './posts.controller'
import {
	createPostSchema,
	getPostsQuerySchema,
	postParamsSchema,
} from './posts.request'

const route = Router()

route
	.post(
		'/',
		auth('ACCESS'),
		validate(createPostSchema, 'body'),
		catchAsync(postsController.create),
	)
	.get(
		'/',
		validate(getPostsQuerySchema, 'query'),
		catchAsync(postsController.findAll),
	)
	.get(
		'/:id',
		validate(postParamsSchema, 'params'),
		catchAsync(postsController.findById),
	)
	.delete(
		'/:id',
		auth('ACCESS'),
		validate(postParamsSchema, 'params'),
		catchAsync(postsController.softDelete),
	)

export const postsRoute = route
