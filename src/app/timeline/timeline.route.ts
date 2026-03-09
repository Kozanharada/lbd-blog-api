import { Router } from 'express'

import { auth, validate } from '../../middleware'
import { catchAsync } from '../../utils'

import { timelineController } from './timeline.controller'
import { timelineQuerySchema } from './timeline.request'

const route = Router()

route.get(
	'/',
	auth('ACCESS'),
	validate(timelineQuerySchema, 'query'),
	catchAsync(timelineController.getTimeline),
)

export const timelineRoute = route
