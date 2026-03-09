import path from 'path'

import { type Request } from 'express'
import multer, { type FileFilterCallback } from 'multer'
import { PDFDocument } from 'pdf-lib'
import sharp from 'sharp'

import { config } from '../config'
import { ERROR_CODE } from '../interface'
import { AppError } from '../middleware'

export const FILE_EXTENSIONS: Record<string, string> = {
	'application/pdf': '.pdf',
	'application/msword': '.doc',
	'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
		'.docx',
	'application/vnd.ms-excel': '.xls',
	'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
	'text/csv': '.csv',
	'application/vnd.ms-powerpoint': '.ppt',
	'application/vnd.openxmlformats-officedocument.presentationml.presentation':
		'.pptx',
}

export const GENERAL_FILE_EXTENSIONS: Record<string, string> = {
	'application/pdf': '.pdf',
	'application/msword': '.doc',
	'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
		'.docx',
	'application/vnd.ms-excel': '.xls',
	'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
	'text/csv': '.csv',
	'application/vnd.ms-powerpoint': '.ppt',
	'application/vnd.openxmlformats-officedocument.presentationml.presentation':
		'.pptx',
	'image/pdf': '.pdf',
	'image/png': '.png',
	'image/jpeg': '.jpeg',
	'image/jpg': '.jpg',
	'image/svg+xml': '.svg',
	'image/webp': '.webp',
	'image/.svg': '.svg',
}

export const IMAGE_EXTENSIONS: Record<string, string> = {
	'image/png': '.png',
	'image/jpeg': '.jpeg',
	'image/jpg': '.jpg',
	'image/svg+xml': '.svg',
	'image/webp': '.webp',
}

export const fileStorage = multer.diskStorage({
	destination: config.app.tmpFolder,
	filename: (req, file, cb) => {
		cb(null, file.originalname)
	},
})

export const fileSizeLimit = (fileSizeLimit: number) => {
	return multer({
		storage: fileStorage,
		limits: { fileSize: fileSizeLimit, fieldSize: 10 * 1024 * 1024 },
		fileFilter: fileFilter as unknown as multer.Options['fileFilter'],
	})
}

export const fileFilter = (
	req: Request,
	file: Express.Multer.File,
	cb: FileFilterCallback,
) => {
	const allowedExtensions = Object.values(GENERAL_FILE_EXTENSIONS)
	const ext = path.extname(file.originalname).toLowerCase()
	const isValidMimeType = Object.keys(GENERAL_FILE_EXTENSIONS).includes(
		file.mimetype,
	)

	if (!allowedExtensions.includes(ext) || !isValidMimeType) {
		cb(
			new AppError(
				ERROR_CODE.BAD_REQUEST.code,
				'File extension is not allowed',
			),
		)
		return
	}

	cb(null, true)
}

export const imageFilter = (
	req: Request,
	file: Express.Multer.File,
	cb: FileFilterCallback,
) => {
	const allowedExtensions = Object.values(IMAGE_EXTENSIONS)
	const ext = path.extname(file.originalname).toLowerCase()
	const isValidMimeType = Object.keys(IMAGE_EXTENSIONS).includes(file.mimetype)

	if (!allowedExtensions.includes(ext) || !isValidMimeType) {
		cb(
			new AppError(ERROR_CODE.BAD_REQUEST.code, 'Only image files are allowed'),
		)
		return
	}

	cb(null, true)
}

export const compressImage = async (
	buffer: Buffer,
	mimeType: string,
): Promise<Buffer> => {
	return await sharp(buffer)
		.resize({ width: 1024 }) // Resize max width 1024px
		.webp({ quality: 100 }) // Change to .webp with quality 100%
		.toFormat('webp')
		.toBuffer()
}

/**
 * Kompresi PDF
 * @param buffer Buffer file PDF
 * @returns Buffer PDF terkompresi
 */
export const isLikelyPdf = (buffer: Buffer): boolean => {
	// Basic magic header check for %PDF-
	if (!buffer || buffer.length < 5) return false
	const header = buffer.subarray(0, 5).toString('utf-8')
	return header === '%PDF-'
}

export const compressPDF = async (
	buffer: Buffer,
): Promise<Buffer | AppError> => {
	try {
		if (!isLikelyPdf(buffer)) {
			return new AppError(
				ERROR_CODE.BAD_REQUEST.code,
				'Invalid PDF file: missing PDF header',
			)
		}
		const pdfDoc = await PDFDocument.load(new Uint8Array(buffer))
		const compressedPdfBytes = await pdfDoc.save()
		return Buffer.from(compressedPdfBytes)
	} catch (e) {
		return new AppError(
			ERROR_CODE.BAD_REQUEST.code,
			'Failed to parse PDF document. Ensure a valid PDF is uploaded.',
		)
	}
}

/**
 * Fungsi utama untuk memilih metode kompresi berdasarkan tipe file
 * @param buffer Buffer file asli
 * @param mimeType Tipe MIME file
 * @returns Buffer file terkompresi
 */
export const compressFile = async (
	buffer: Buffer,
	mimeType: string,
): Promise<Buffer | AppError> => {
	try {
		if (
			['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(mimeType)
		) {
			return await compressImage(buffer, mimeType)
		}
		if (mimeType === 'application/pdf') {
			return await compressPDF(buffer)
		}
		return buffer
	} catch {
		return new AppError(
			ERROR_CODE.BAD_REQUEST.code,
			'Failed to process uploaded file',
		)
	}
}
