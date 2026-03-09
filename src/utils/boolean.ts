export const parseBoolean = (value: any): boolean | undefined => {
	if (value === undefined || value === null) return undefined
	if (typeof value === 'boolean') return value
	if (typeof value === 'string') {
		const lower = value.toLowerCase().trim()
		if (lower === 'true' || lower === '1') return true
		if (lower === 'false' || lower === '0') return false
	}
	return undefined
}
