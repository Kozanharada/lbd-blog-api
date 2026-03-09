import type { CorsOptions } from 'cors'

import { config } from './env-loader'

/**
 * CORS Configuration
 *
 * Implements secure CORS settings with:
 * - Strict origin validation
 * - Environment-based allowed origins
 * - Proper handling of credentials
 * - Security against reflected origin attacks
 */

/**
 * Get allowed origins from environment variable
 * Format: comma-separated list of origins
 * Example: http://localhost:3000,http://localhost:3001,http://localhost:5173
 * Example: https://example.com,https://app.example.com
 */
const getAllowedOrigins = (): string[] => {
	const originsEnv = config.app.allowedOrigins

	if (!originsEnv || originsEnv.length === 0) {
		console.warn('⚠️  ALLOWED_ORIGINS is not set. No origins will be allowed.')
		return []
	}

	return originsEnv
		.map((origin) => origin.trim())
		.filter((origin) => origin.length > 0)
}

/**
 * Normalize origin by ensuring it has a protocol
 * Some environments (like App Engine) may send origin without protocol
 */
const normalizeOrigin = (origin: string): string => {
	if (!origin) return origin

	// If origin doesn't start with http:// or https://, assume https://
	if (!origin.startsWith('http://') && !origin.startsWith('https://')) {
		return `https://${origin}`
	}

	return origin
}

/**
 * Validate if an origin is allowed
 */
const isOriginAllowed = (
	origin: string | undefined,
	allowedOrigins: string[],
): boolean => {
	if (!origin) {
		// In production, reject requests without origin header
		// These could be:
		// 1. Server-to-server requests (should use API keys instead)
		// 2. Potentially malicious requests
		if (process.env.NODE_ENV === 'production') {
			return false
		}
		// In development, allow requests without origin (e.g., Postman, curl)
		return true
	}

	const normalizedOrigin = normalizeOrigin(origin)

	// Strict origin validation - must be in allowed list
	return allowedOrigins.includes(normalizedOrigin)
}

/**
 * CORS Options Configuration
 */
export const corsOptions: CorsOptions = {
	/**
	 * Origin validation function
	 * Implements strict origin checking to prevent reflected origin attacks
	 */
	origin: (origin, callback) => {
		const allowedOrigins = getAllowedOrigins()

		if (isOriginAllowed(origin, allowedOrigins)) {
			// Origin is allowed
			callback(null, true)
		} else {
			// Origin is not allowed
			console.warn(
				`🚫 CORS: Blocked request from origin: ${origin || 'undefined'}`,
			)
			callback(new Error('Not allowed by CORS'))
		}
	},

	/**
	 * Allow credentials (cookies, authorization headers, etc.)
	 *
	 * Set to TRUE if:
	 * - Your frontend sends cookies (session-based auth)
	 * - You use cookie-based CSRF tokens
	 * - You need stateful sessions
	 *
	 * Set to FALSE if:
	 * - You use JWT in Authorization header (like this API) ✅
	 * - You want a stateless API
	 * - You want to reduce CSRF attack surface
	 *
	 * This API uses JWT in Authorization header, so credentials are NOT needed.
	 * Set CORS_CREDENTIALS=true in .env if you need to enable it.
	 */
	credentials: false,

	/**
	 * Allowed HTTP methods
	 */
	methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

	/**
	 * Allowed headers
	 * Add any custom headers your application uses
	 */
	allowedHeaders: [
		'Content-Type',
		'Authorization',
		'X-Requested-With',
		'Accept',
		'Origin',
		'X-API-Key',
		'Content-Length',
		'X-Request-Id',
		'Content-Disposition',
		'Application-Key',
		'Pragma',
		'X-Content-Type-Options',
		'X-Frame-Options',
	],

	/**
	 * Exposed headers
	 * Headers that the browser is allowed to access
	 */
	exposedHeaders: [
		// 'Content-Length',
		// 'Content-Type',
		// 'X-Request-Id',
	],

	/**
	 * Preflight cache duration (in seconds)
	 * How long the browser can cache the preflight response
	 */
	maxAge: 86400, // 24 hours

	/**
	 * Pass the CORS preflight response to the next handler
	 * Set to false to handle OPTIONS requests automatically
	 */
	preflightContinue: false,

	/**
	 * Provides a status code to use for successful OPTIONS requests
	 */
	optionsSuccessStatus: 204,
}

/**
 * Export allowed origins for use in other parts of the application
 */
export const allowedOrigins = getAllowedOrigins()
