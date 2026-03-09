import { type NextFunction, type Request, type Response } from 'express'

import { config } from '../config'

function buildFrameAncestors({
	includeSelf = true,
}: { includeSelf?: boolean } = {}) {
	const sources = new Set<string>()

	if (includeSelf) sources.add(`'self'`)

	// Normalisasi origin ke "scheme://host[:port]"
	const allowedOrigins = config.app.allowedOrigins || []
	for (const origin of allowedOrigins) {
		try {
			const u = new URL(origin)
			sources.add(`${u.protocol}//${u.host}`)
		} catch {
			// kalau ada pola seperti https://*.trusted.com biarkan apa adanya
			sources.add(origin)
		}
	}

	if (sources.size === 0) return `frame-ancestors 'none'`
	return `frame-ancestors ${[...sources].join(' ')}`
}

/**
 * Security middleware untuk menambahkan header keamanan
 * Mencegah kebocoran informasi dan serangan XSS, clickjacking, dll.
 * Light-weight alternative to Helmet.
 */
export const securityHeaders = (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	// Disable X-Powered-By
	res.removeHeader('X-Powered-By')

	// Anti-Clickjacking: X-Frame-Options
	// 'DENY' or 'SAMEORIGIN' depending on needs.
	// Modern browsers use CSP frame-ancestors, but this is a fallback.
	res.setHeader('X-Frame-Options', 'DENY')

	// Anti-MIME Sniffing
	res.setHeader('X-Content-Type-Options', 'nosniff')

	// DNS Prefetch Control (off for privacy)
	res.setHeader('X-DNS-Prefetch-Control', 'off')

	// Download Options (IE8 specific, but harmless)
	res.setHeader('X-Download-Options', 'noopen')

	// XSS Protection (Legacy but good for defense-in-depth on older browsers)
	res.setHeader('X-XSS-Protection', '1; mode=block')

	// HSTS - Force HTTPS
	const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https'
	if (isHttps) {
		res.setHeader(
			'Strict-Transport-Security',
			'max-age=15552000; includeSubDomains',
		)
	}

	// Referrer Policy: control how much info is sent in Referer header
	res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')

	// Content Security Policy (CSP)
	// Default to very strict settings for API. Adjust as needed.
	const cspDirectives = [
		`default-src 'none'`, // Block everything by default
		`base-uri 'self'`, // Restrict <base> tag
		`font-src 'self' https: data:`, // Allow fonts
		`form-action 'self'`, // Restrict form submissions
		`img-src 'self' data:`, // Allow images
		`object-src 'none'`, // Block plugins
		`script-src 'self'`, // Allow scripts from self
		`script-src-attr 'none'`, // Block inline event handlers
		`style-src 'self' https: 'unsafe-inline'`, // Allow styles (unsafe-inline often needed)
		`upgrade-insecure-requests`, // Upgrade HTTP to HTTPS
		`frame-ancestors 'none'`, // Prevent framing (clickjacking)
		// Enable dynamic frame ancestors based on allowedOrigins, and comment out frame-ancestors 'none'
		// buildFrameAncestors({ includeSelf: true }),
	]

	res.setHeader('Content-Security-Policy', cspDirectives.join('; '))
	res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp')
	res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
	res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')

	next()
}
