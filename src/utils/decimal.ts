import { Prisma } from '../prisma/client'

export const formatDecimal = (value: Prisma.Decimal | null): string | null => {
	if (value === null) return null
	return Number(value).toFixed(5)
}

export const fixDecimal = (val?: Prisma.Decimal | number): string | null => {
	if (val === null || val === undefined) return null

	if (typeof val === 'number') {
		return val.toFixed(5)
	}
	return val.toFixed(5)
}

export const toStringDecimal = (value: any, digits = 10): string | null => {
	if (value === null || value === undefined) return null

	// Jika Prisma.Decimal
	if (value instanceof Prisma.Decimal) {
		return value.toFixed(digits)
	}

	// Jika string ("1.0000")
	if (typeof value === 'string') {
		// validasi apakah numeric
		if (!/^-?\d+(\.\d+)?$/.test(value)) return value
		// normalize ke fixed 10
		return Number(value).toFixed(digits)
	}

	// Jika number
	if (typeof value === 'number') {
		return value.toFixed(digits)
	}

	return null
}

export const getDecimalDigits = (val?: number | string | null): number => {
	if (!val) return 0

	if (typeof val !== 'string') return 0

	if (!/^-?\d+(\.\d+)?$/.test(val)) return 0

	const [, decimals] = val.split('.')

	return decimals ? decimals.length : 0
}

export const formatDecimalWithPrecision = (
	value: Prisma.Decimal | string | number | null,
	precision?: number,
) => {
	if (value === null) return null

	const num = value instanceof Prisma.Decimal ? value.toNumber() : Number(value)
	if (precision === undefined || precision === null) return num
	return num.toFixed(precision)
}
