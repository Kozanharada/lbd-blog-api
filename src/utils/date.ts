import { format, parseISO } from 'date-fns'
import { id } from 'date-fns/locale'
import { toZonedTime } from 'date-fns-tz'

import { ERROR_CODE } from '../interface'
import { AppError } from '../middleware'

export function formatDate(date: Date): string {
	const minutes = new Date(date).getUTCMinutes().toString().padStart(2, '0')
	const hours = new Date(date).getHours().toString().padStart(2, '0')
	const month = new Date(date).toLocaleString('id-ID', { month: 'long' })
	const year = new Date(date).getFullYear()
	const getDate = new Date(date).getDate()

	return `${getDate} ${month} ${year}, ${hours}:${minutes}`
}

// convert ke detik (10 digit) - always compute at call time
export const unixSeconds = (): number => Math.floor(Date.now() / 1000)
export const timestamp = `${new Date().toISOString().replace(/[-T:.Z]/g, '')}`
export const unixTimestamp = `${new Date().getTime()}${new Date().getTime() - 10}`

export const dateFormat = (dateString: Date): string => {
	const options: Intl.DateTimeFormatOptions = {
		year: 'numeric',
		month: 'long',
		day: 'numeric',
	}
	const date: Date = new Date(dateString)
	return date.toLocaleDateString('id-ID', options)
}

export const formatDateId = (date: string, day = false) => {
	return format(new Date(date), day ? 'EEEE, d MMMM yyyy' : 'd MMMM yyyy', {
		locale: {
			...id,
			localize: {
				...id.localize,
				month: (monthIndex) => {
					const monthsInEnglish = [
						'January',
						'February',
						'March',
						'April',
						'May',
						'June',
						'July',
						'August',
						'September',
						'October',
						'November',
						'December',
					]
					return monthsInEnglish[monthIndex]
				},
				day: (dayIndex) => {
					const daysInEnglish = [
						'Sunday',
						'Monday',
						'Tuesday',
						'Wednesday',
						'Thursday',
						'Friday',
						'Saturday',
					]
					return daysInEnglish[dayIndex]
				},
			},
		},
	})
}

const TIME_ZONES = {
	WIB: 'Asia/Jakarta',
	WITA: 'Asia/Makassar',
	WIT: 'Asia/Jayapura',
}

export function formatDateIndonesia(
	date: string,
	timeZone: keyof typeof TIME_ZONES,
	dateFormat: string,
) {
	if (!TIME_ZONES[timeZone]) {
		throw new AppError(
			ERROR_CODE.BAD_REQUEST.code,
			'Invalid time zone. Use WIB, WITA, or WIT.',
		)
	}
	const parsedDate = parseISO(date) // hanya jalan kalau formatnya ISO
	const zonedDate = toZonedTime(parsedDate, TIME_ZONES[timeZone])
	return format(zonedDate, dateFormat, { locale: id })
}

// --- Helpers: reusable formatting ---
export function formatBytes(bytes?: number | null): string | undefined {
	if (bytes == null || isNaN(Number(bytes))) return undefined
	let val = Number(bytes)
	const units = ['B', 'KB', 'MB', 'GB', 'TB']
	let idx = 0
	while (val >= 1024 && idx < units.length - 1) {
		val /= 1024
		idx++
	}
	const formatted =
		val >= 10
			? Math.round(val).toString()
			: (Math.round(val * 10) / 10).toString()
	return `${formatted} ${units[idx]}`
}

export function humanDateWIB(iso?: string): string | undefined {
	if (!iso) return undefined
	try {
		return formatDateIndonesia(iso, 'WIB', 'd MMMM yyyy HH:mm')
	} catch {
		return undefined
	}
}
