import { type User } from '../../prisma/client'

import { type AuthDTO } from './auth.dto'

export const authDTOMapper = (
	user: User,
	accessToken: string,
	refreshToken: string,
): AuthDTO => {
	return {
		accessToken,
		refreshToken,
		user: {
			id: user.id,
			name: user.name,
			username: user.username,
			email: user.email,
		},
	}
}
