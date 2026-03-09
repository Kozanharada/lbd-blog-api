import compression from 'compression'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import rateLimit from 'express-rate-limit'
import morgan from 'morgan'

import { corsOptions } from './config'
import { errorHandler, hideErrorDetails, securityHeaders } from './middleware'
import routes from './routes'

dotenv.config()

const PORT = process.env.PORT ?? 3000
const app = express()

// Rate limiter configuration
const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
	standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers
})

async function bootstrap() {
	app.set('trust proxy', 1) // Required for rate limiting behind proxies (load balancers)

	// 🛡️ Security Headers (Custom Light-weight)
	app.use(securityHeaders)

	// ⚡ Compression (Gzip)
	app.use(compression())

	// 🚦 Rate Limiting
	app.use(limiter)

	app.use(cors(corsOptions))
	app.use(morgan('dev'))
	app.disable('x-powered-by') // Helmet also does this, but keeping it is harmless
	app.use(express.json())

	app.use(routes)
	app.use(hideErrorDetails)
	app.use(errorHandler)

	app.listen(PORT, () => {
		console.log(`🚀 Server is running on http://localhost:${PORT}`)
	})
}

bootstrap().catch((err) => {
	console.error('❌ Failed to start server:', err)
	process.exit(1)
})
