export interface AuthDTO {
	accessToken: string
	refreshToken: string
	user: {
		id: string
		name: string
		username: string
		email: string
	}
}
