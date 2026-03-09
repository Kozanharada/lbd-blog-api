import bcrypt from 'bcrypt'

import { ERROR_CODE } from '../../interface'
import { AppError } from '../../middleware'
import {
	generateAccessToken,
	generateRefreshToken,
	verifyToken,
} from '../../utils'

import { authDTOMapper } from './auth.mapper'
import { authRepository } from './auth.repository'
import {
	type LoginInput,
	type RefreshInput,
	type RegisterInput,
} from './auth.request'

export const authService = {
	async register(data: RegisterInput) {
		const [existingEmail, existingUsername] = await Promise.all([
			authRepository.findByEmail(data.email),
			authRepository.findByUsername(data.username),
		])

		if (existingEmail) {
			return new AppError(ERROR_CODE.BAD_REQUEST.code, 'Email already in use')
		}
		if (existingUsername) {
			return new AppError(ERROR_CODE.BAD_REQUEST.code, 'Username already taken')
		}

		const hashedPassword = await bcrypt.hash(data.password, 12)
		const user = await authRepository.createUser({
			name: data.name,
			username: data.username,
			email: data.email,
			password: hashedPassword,
		})

		const accessToken = generateAccessToken(user.id)
		const refreshToken = generateRefreshToken(user.id)

		return authDTOMapper(user, accessToken, refreshToken)
	},

	async login(data: LoginInput) {
		const user = await authRepository.findByEmail(data.email)
		if (!user) {
			return new AppError(
				ERROR_CODE.UNAUTHORIZED.code,
				'Invalid email or password',
			)
		}

		const isPasswordValid = await bcrypt.compare(data.password, user.password)
		if (!isPasswordValid) {
			return new AppError(
				ERROR_CODE.UNAUTHORIZED.code,
				'Invalid email or password',
			)
		}

		const accessToken = generateAccessToken(user.id)
		const refreshToken = generateRefreshToken(user.id)

		return authDTOMapper(user, accessToken, refreshToken)
	},

	async refresh(data: RefreshInput) {
		try {
			const decoded = verifyToken(data.refreshToken, 'REFRESH')
			if (decoded.type !== 'REFRESH') {
				return new AppError(
					ERROR_CODE.UNAUTHORIZED.code,
					'Invalid refresh token',
				)
			}

			const accessToken = generateAccessToken(decoded.userId)
			return { accessToken }
		} catch {
			return new AppError(
				ERROR_CODE.UNAUTHORIZED.code,
				'Invalid or expired refresh token',
			)
		}
	},
}
