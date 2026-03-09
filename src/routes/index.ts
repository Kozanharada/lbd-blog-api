import { type NextFunction, type Request, type Response, Router } from 'express'

import { authRoute } from '../app/auth/auth.route'
import { followsRoute } from '../app/follows/follows.route'
import { likesRoute } from '../app/likes/likes.route'
import { postsRoute } from '../app/posts/posts.route'
import { timelineRoute } from '../app/timeline/timeline.route'
import { userRoute } from '../app/user/user.route'
import { ERROR_CODE } from '../interface'
import { AppError } from '../middleware'
import { ResponseHandler } from '../utils'

const route = Router()

route.use('/auth', authRoute)
route.use('/users', userRoute)
route.use('/posts', postsRoute)
route.use('/posts/:postId/likes', likesRoute)
route.use('/follows', followsRoute)
route.use('/timeline', timelineRoute)

route.get('/', (req: Request, res: Response) => {
	ResponseHandler.ok(res, null, 'Hello World 🌍🚀')
})

route.use('*', (req: Request, res: Response, next: NextFunction) => {
	const error = new AppError(ERROR_CODE.NOT_FOUND.code)
	next(error)
})

export default route
