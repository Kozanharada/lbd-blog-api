import { redis } from '../config'

/**
 * Get data from cache
 * @param key Cache key
 */
export const getCache = async <T>(key: string): Promise<T | null> => {
	try {
		const data = await redis.get(key)
		if (!data) return null
		return JSON.parse(data) as T
	} catch (error) {
		console.error(`Cache Read Error [${key}]:`, error)
		return null
	}
}

/**
 * Set data to cache
 * @param key Cache key
 * @param data Data to cache
 * @param ttl Time to live in seconds (default 3600 = 1 hour)
 */
export const setCache = async (
	key: string,
	data: any,
	ttl: number = 3600,
): Promise<void> => {
	try {
		await redis.set(key, JSON.stringify(data), 'EX', ttl)
	} catch (error) {
		console.error(`Cache Write Error [${key}]:`, error)
	}
}

/**
 * Delete data from cache
 * @param key Cache key
 */
export const delCache = async (key: string): Promise<void> => {
	try {
		await redis.del(key)
	} catch (error) {
		console.error(`Cache Delete Error [${key}]:`, error)
	}
}

/**
 * Clear all cache
 */
export const clearCache = async (): Promise<void> => {
	try {
		await redis.flushall()
	} catch (error) {
		console.error('Cache Clear Error:', error)
	}
}
