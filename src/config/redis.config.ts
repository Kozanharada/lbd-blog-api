// Redis is currently disabled. Replace this stub with a real ioredis
// instance once Redis is configured in the environment.
export const redis = {
	get: async (_key: string) => null,
	set: async (..._args: unknown[]) => null,
	del: async (_key: string) => null,
	flushall: async () => null,
} as const
