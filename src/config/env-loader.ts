import dotenv from 'dotenv'

dotenv.config()

const config = {
	app: {
		tmpFolder: process.env.TMP_FOLDER ?? '/tmp',
		otpExpiry: process.env.OTP_EXPIRY ?? '3m',
		serverName: process.env.SERVER_NAME ?? '',
		port: process.env.PORT ?? 3000,
		env: process.env.NODE_ENV ?? 'development',
		baseUrl: process.env.BASE_URL ?? 'http://localhost:3000',
		allowedOrigins: process.env.ALLOWED_ORIGINS
			? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim())
			: undefined,
	},
	db: {
		url: process.env.DATABASE_URL,
		host: process.env.DATABASE_HOST ?? 'localhost',
		port: process.env.DATABASE_PORT ?? 3306,
		user: process.env.DATABASE_USER ?? 'root',
		password: process.env.DATABASE_PASSWORD ?? '',
		database: process.env.DATABASE_NAME ?? 'default',
	},
	google: {
		storage: {
			url: (process.env.GCS_URL ?? 'default').replace('.com/', '.com'),
			bucket: process.env.GCS_BUCKET ?? 'default',
			folder: process.env.GCS_FOLDER ?? 'central-dev',
			projectId: process.env.GCP_PROJECT_ID ?? 'default',
			credentials: process.env.GCP_CREDENTIALS ?? 'default',
		},
	},
	jwt: {
		accessPrivateKey: process.env.JWT_ACCESS_PRIVATE_KEY ?? '',
		accessPublicKey: process.env.JWT_ACCESS_PUBLIC_KEY ?? '',
		refreshPrivateKey: process.env.JWT_REFRESH_PRIVATE_KEY ?? '',
		refreshPublicKey: process.env.JWT_REFRESH_PUBLIC_KEY ?? '',
		expiry: process.env.JWT_EXPIRY ?? '24',
		refreshExpiry: process.env.JWT_REFRESH_EXPIRY ?? '7d',
	},
}

export { config }
