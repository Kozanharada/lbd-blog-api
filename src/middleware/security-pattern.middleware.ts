import { type Request, type Response, type NextFunction } from 'express'

import { ERROR_CODE } from '../interface'

import { AppError } from './error-handler'

/**
 * Security Filter Middleware
 * Memblokir request yang mengandung pattern berbahaya untuk mencegah:
 * - OS Command Injection
 * - SQL Injection
 * - XSS (Cross-Site Scripting)
 * - Path Traversal
 * - LDAP Injection
 */

// Pattern for OS Command Injection
const COMMAND_INJECTION_PATTERNS = [
	// Pipe dan chaining commands
	/\|/g, // Pipe
	/;/g, // Semicolon command separator
	/&&/g, // AND operator
	/\|\|/g, // OR operator
	/`/g, // Backtick command substitution
	/\$\(/g, // Command substitution
	/\$\{/g, // Variable expansion

	// Common shell commands
	/\b(ping|curl|wget|nc|netcat|telnet|ssh|ftp)\b/gi,
	/\b(bash|sh|zsh|fish|csh|tcsh|ksh)\b/gi,
	/\b(cat|ls|dir|pwd|cd|mkdir|rmdir|rm|mv|cp)\b/gi,
	/\b(chmod|chown|kill|ps|top|whoami|id|sudo)\b/gi,
	/\b(exec|eval|system|passthru|shell_exec)\b/gi,

	// File operations yang berbahaya
	/\b(\/bin\/|\/usr\/bin\/|\/sbin\/|\/usr\/sbin\/)\b/gi,
	/\b(\/etc\/passwd|\/etc\/shadow|\/etc\/hosts)\b/gi,

	// Network commands
	/\b(nslookup|dig|host|ifconfig|ipconfig|netstat)\b/gi,

	// Redirection operators
	/>/g, // Output redirection
	/</g, // Input redirection
	/>>/g, // Append redirection

	// Comment characters (untuk bypass)
	/#/g, // Hash comment
	/\/\*/g, // Multi-line comment start
	/\*\//g, // Multi-line comment end
]

// Pattern untuk SQL Injection
const SQL_INJECTION_PATTERNS = [
	// SQL Keywords
	/\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|TRUNCATE)\b/gi,
	/\b(UNION|JOIN|WHERE|FROM|HAVING|GROUP BY|ORDER BY)\b/gi,
	/\b(EXEC|EXECUTE|DECLARE|CAST|CONVERT)\b/gi,

	// SQL Comments
	/--/g, // SQL comment
	/\/\*/g, // Multi-line comment
	/\*\//g, // Multi-line comment end

	// SQL Operators
	/\bOR\s+1\s*=\s*1\b/gi,
	/\bAND\s+1\s*=\s*1\b/gi,
	/'\s*OR\s*'1'\s*=\s*'1/gi,
	/'\s*OR\s*1\s*=\s*1/gi,

	// SQL Functions
	/\b(SLEEP|BENCHMARK|WAITFOR|DELAY)\b/gi,
	/\b(LOAD_FILE|INTO OUTFILE|INTO DUMPFILE)\b/gi,
]

// Pattern untuk XSS (Cross-Site Scripting)
const XSS_PATTERNS = [
	// Script tags
	/<script[^>]*>.*?<\/script>/gi,
	/<script[^>]*>/gi,

	// Event handlers
	/on\w+\s*=\s*["']?[^"']*["']?/gi,
	/\bon(load|error|click|mouseover|focus|blur)\s*=/gi,

	// JavaScript protocol
	/javascript:/gi,
	/vbscript:/gi,

	// Data URIs
	/data:text\/html/gi,

	// HTML entities yang mencurigakan
	/&#x?[0-9a-f]+;/gi,
]

// Pattern untuk Path Traversal
const PATH_TRAVERSAL_PATTERNS = [
	/\.\.\//g, // ../ (Unix)
	/\.\.\\/g, // ..\ (Windows)
	/%2e%2e%2f/gi, // URL encoded ../
	/%2e%2e%5c/gi, // URL encoded ..\
	/\.\.%2f/gi, // Mixed encoding
	/\.\.%5c/gi, // Mixed encoding
]

// Pattern untuk LDAP Injection
const LDAP_INJECTION_PATTERNS = [
	/\*/g, // Wildcard
	/\(/g, // Opening parenthesis
	/\)/g, // Closing parenthesis
	/\\/g, // Backslash
	/\|/g, // Pipe
	/&/g, // Ampersand
]

// Karakter khusus yang mencurigakan
const SUSPICIOUS_CHARACTERS = [
	/\x00/g, // Null byte
	/\r/g, // Carriage return (dalam konteks tertentu)
	/\n/g, // Newline (dalam konteks tertentu)
]

/**
 * Whitelist: Pattern yang diperbolehkan
 * Tambahkan pattern yang legitimate di sini
 */
const WHITELIST_PATTERNS = [
	// Email addresses
	/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
	// URLs (legitimate)
	/^https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/,
	// UUIDs
	/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
	// Dates
	/^\d{4}-\d{2}-\d{2}$/,
	/^\d{2}\/\d{2}\/\d{4}$/,
]

/**
 * Whitelist: Paths yang dikecualikan dari filtering
 * Tambahkan path yang perlu dikecualikan di sini
 */
const EXCLUDED_PATHS = [
	'/health', // Health check endpoint
	'/metrics', // Metrics endpoint
	// Tambahkan path lain
]

/**
 * Check if value matches any whitelist pattern
 */
function isWhitelisted(value: string): boolean {
	return WHITELIST_PATTERNS.some((pattern) => pattern.test(value))
}

/**
 * Check if value contains suspicious patterns
 */
function containsSuspiciousPattern(
	value: string,
	patterns: RegExp[],
): { found: boolean; pattern?: string; match?: string } {
	for (const pattern of patterns) {
		const match = value.match(pattern)
		if (match) {
			return {
				found: true,
				pattern: pattern.toString(),
				match: match[0],
			}
		}
	}
	return { found: false }
}

/**
 * Sanitize and validate input
 */
function validateInput(
	value: any,
	key: string,
	location: string,
): { valid: boolean; reason?: string; pattern?: string; key?: string } {
	// Skip validation untuk tipe data non-string
	if (typeof value !== 'string') {
		return { valid: true }
	}

	// Skip jika value kosong
	if (!value || value.trim() === '') {
		return { valid: true }
	}

	// Check whitelist dulu
	if (isWhitelisted(value)) {
		return { valid: true }
	}

	// Check Command Injection
	const cmdCheck = containsSuspiciousPattern(value, COMMAND_INJECTION_PATTERNS)
	if (cmdCheck.found) {
		return {
			valid: false,
			reason: `Potential OS Command Injection detected in ${location}.${key}`,
			pattern: cmdCheck.match,
		}
	}

	// Check SQL Injection
	const sqlCheck = containsSuspiciousPattern(value, SQL_INJECTION_PATTERNS)
	if (sqlCheck.found) {
		return {
			valid: false,
			reason: `Potential SQL Injection detected in ${location}.${key}`,
			pattern: sqlCheck.match,
		}
	}

	// Check XSS
	const xssCheck = containsSuspiciousPattern(value, XSS_PATTERNS)
	if (xssCheck.found) {
		return {
			valid: false,
			reason: `Potential XSS attack detected in ${location}.${key}`,
			pattern: xssCheck.match,
		}
	}

	// Check Path Traversal
	const pathCheck = containsSuspiciousPattern(value, PATH_TRAVERSAL_PATTERNS)
	if (pathCheck.found) {
		return {
			valid: false,
			reason: `Potential Path Traversal attack detected in ${location}.${key}`,
			pattern: pathCheck.match,
		}
	}

	// Check LDAP Injection (optional, bisa di-comment jika tidak pakai LDAP)
	const ldapCheck = containsSuspiciousPattern(value, LDAP_INJECTION_PATTERNS)
	if (ldapCheck.found) {
		return {
			valid: false,
			reason: `Potential LDAP Injection detected in ${location}.${key}`,
			pattern: ldapCheck.match,
		}
	}

	// Check Suspicious Characters
	const charCheck = containsSuspiciousPattern(value, SUSPICIOUS_CHARACTERS)
	if (charCheck.found) {
		return {
			valid: false,
			reason: `Suspicious character detected in ${location}.${key}`,
			pattern: 'null byte or control character',
		}
	}

	return { valid: true }
}

/**
 * Recursively validate object
 */
function validateObject(
	obj: any,
	location: string,
): { valid: boolean; reason?: string; key?: string; pattern?: string } {
	if (typeof obj !== 'object' || obj === null) {
		return { valid: true }
	}

	for (const [key, value] of Object.entries(obj)) {
		// Validate current value
		const result = validateInput(value, key, location)
		if (!result.valid) {
			return { ...result, key }
		}

		// Recursively validate nested objects
		if (typeof value === 'object' && value !== null) {
			const nestedResult = validateObject(value, `${location}.${key}`)
			if (!nestedResult.valid) {
				return nestedResult
			}
		}

		// Validate arrays
		if (Array.isArray(value)) {
			for (let i = 0; i < value.length; i++) {
				const itemResult = validateInput(value[i], `${key}[${i}]`, location)
				if (!itemResult.valid) {
					return { ...itemResult, key: `${key}[${i}]` }
				}

				// Recursively validate nested objects in array
				if (typeof value[i] === 'object' && value[i] !== null) {
					const nestedResult = validateObject(
						value[i],
						`${location}.${key}[${i}]`,
					)
					if (!nestedResult.valid) {
						return nestedResult
					}
				}
			}
		}
	}

	return { valid: true }
}

/**
 * Security Filter Middleware
 */
export const securityPattern = (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		// Skip validation untuk excluded paths
		if (EXCLUDED_PATHS.includes(req.path)) {
			next()
			return
		}

		// Validate query parameters
		const queryValidation = validateObject(req.query, 'query')
		if (!queryValidation.valid) {
			throw new AppError(
				ERROR_CODE.BAD_REQUEST.code,
				`Security violation: ${queryValidation.reason}. Pattern: "${queryValidation.pattern}"`,
			)
		}

		// Validate body parameters
		const bodyValidation = validateObject(req.body, 'body')
		if (!bodyValidation.valid) {
			throw new AppError(
				ERROR_CODE.BAD_REQUEST.code,
				`Security violation: ${bodyValidation.reason}.Pattern: "${bodyValidation.pattern}"`,
			)
		}

		// Validate URL parameters
		const paramsValidation = validateObject(req.params, 'params')
		if (!paramsValidation.valid) {
			throw new AppError(
				ERROR_CODE.BAD_REQUEST.code,
				`Security violation: ${paramsValidation.reason}. Pattern: "${paramsValidation.pattern}"`,
			)
		}

		// Validate headers (optional, bisa di-comment jika terlalu strict)
		const headersValidation = validateObject(req.headers, 'headers')
		if (!headersValidation.valid) {
			throw new AppError(
				ERROR_CODE.BAD_REQUEST.code,
				`Security violation: ${headersValidation.reason}. Pattern: "${headersValidation.pattern}"`,
			)
		}

		// Log suspicious activity (opsional)
		// if (process.env.NODE_ENV === 'production') {
		// 	// Log ke monitoring system
		// }

		next()
	} catch (error) {
		// Log security violation
		console.error('🚨 Security Filter:', {
			timestamp: new Date().toISOString(),
			ip: req.ip,
			method: req.method,
			path: req.path,
			error: error instanceof Error ? error.message : 'Unknown error',
		})

		next(error)
	}
}

/**
 * Strict Security Filter (untuk endpoint yang sangat sensitif)
 * Lebih ketat dalam validasi
 */
export const strictSecurityPattern = (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		// Validate semua termasuk headers
		const headersValidation = validateObject(req.headers, 'headers')
		if (!headersValidation.valid) {
			throw new AppError(
				ERROR_CODE.BAD_REQUEST.code,
				`Security violation: ${headersValidation.reason}`,
			)
		}

		// Jalankan security filter biasa
		securityPattern(req, res, next)
	} catch (error) {
		console.error('🚨 Strict Security Filter:', {
			timestamp: new Date().toISOString(),
			ip: req.ip,
			method: req.method,
			path: req.path,
			error: error instanceof Error ? error.message : 'Unknown error',
		})

		next(error)
	}
}
