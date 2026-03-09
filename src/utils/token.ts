import jwt from 'jsonwebtoken'

import { config } from '../config'

type TokenType = 'AUTH' | 'ACCESS' | 'REFRESH'

export const generateAccessToken = (userId: string) => {
	const secret = config.jwt.accessPrivateKey
	const expiresIn = Number(config.jwt.expiry) * 60 * 60
	const payload = { type: 'ACCESS', userId }
	return jwt.sign(payload, secret, { expiresIn })
}

export const generateRefreshToken = (userId: string) => {
	const secret = config.jwt.refreshPrivateKey
	const expiresIn = config.jwt
		.refreshExpiry as `${number}${'d' | 'h' | 'm' | 's'}`
	const payload = { type: 'REFRESH', userId }
	return jwt.sign(payload, secret, { expiresIn })
}

export const generateAuthToken = (userId: string) => {
	const secret = config.jwt.accessPrivateKey
	const expiresIn = 60 * 15
	const payload = { type: 'AUTH', userId }
	return jwt.sign(payload, secret, { expiresIn })
}

export const verifyToken = (token: string, type: TokenType) => {
	const secret =
		type === 'REFRESH'
			? config.jwt.refreshPrivateKey
			: config.jwt.accessPrivateKey
	return jwt.verify(token, secret) as jwt.JwtPayload & {
		type: string
		userId: string
	}
}
