import { type Request, type RequestHandler } from 'express'
import multer from 'multer'

import { ERROR_CODE } from '../interface'
import { fileFilter, fileSizeLimit, fileStorage } from '../utils/object-files'

import { AppError } from './error-handler'

interface UploadField {
	name: string
	maxCount: number
}

interface UploadConfig {
	fileSize: number
	fields: UploadField[]
	useMemoryStorage?: boolean
}

const defaultFields: UploadField[] = [
	{ name: 'file', maxCount: 1 }, // default field for general upload
	{ name: 'document', maxCount: 1 }, // specific field for document
	{ name: 'image', maxCount: 1 }, // specific field for image upload
]

/**
 * 1. Basic usage with default fields (single files)
 * fileUploadMiddleware(5 * 1024 * 1024)
 *
 * 2. Multiple files upload for one field
 * fileUploadMiddleware(createMultipleUploadConfig('images', 5, 10 * 1024 * 1024, true)) // 5 images, 10MB each
 *
 * 3. Multiple files upload for multiple fields
 * fileUploadMiddleware({
 *  fileSize: 15 * 1024 * 1024,
 * 		fields: [
 * 			{ name: 'profile', maxCount: 1 },
 * 			{ name: 'gallery', maxCount: 5 },
 * 			{ name: 'documents', maxCount: 3 }
 *		]
 * }),
 */

/**
 * Creates file upload middleware with custom configuration
 * @param config - Upload configuration or file size number
 * @returns Express middleware for file uploads
 */
export const fileUploadMiddleware = (
	config: number | UploadConfig,
): RequestHandler => {
	const uploadConfig: UploadConfig =
		typeof config === 'number'
			? { fileSize: config, fields: defaultFields, useMemoryStorage: false }
			: { useMemoryStorage: false, ...config } // ✅ Default false

	return (req, res, next) => {
		const request = req as Request & { fileSizeLimit?: number }

		if (!request.fileSizeLimit) {
			request.fileSizeLimit = uploadConfig.fileSize
		}

		// ✅ Pilih storage berdasarkan config
		const storage = uploadConfig.useMemoryStorage
			? multer.memoryStorage()
			: fileStorage

		const upload = multer({
			storage,
			limits: {
				fileSize: uploadConfig.fileSize,
				fieldSize: 10 * 1024 * 1024,
			},
			fileFilter: fileFilter as unknown as multer.Options['fileFilter'],
		})

		upload.fields(uploadConfig.fields)(req as any, res as any, (err) => {
			if (err) {
				if (err instanceof multer.MulterError) {
					if (err.code === 'LIMIT_FILE_SIZE') {
						const limitMB =
							(request.fileSizeLimit ?? uploadConfig.fileSize) / (1024 * 1024)
						next(
							new AppError(
								ERROR_CODE.BAD_REQUEST.code,
								`File size exceeds the allowed limit of ${limitMB} MB`,
							),
						)
						return
					}
					if (err.code === 'LIMIT_UNEXPECTED_FILE') {
						next(
							new AppError(
								ERROR_CODE.BAD_REQUEST.code,
								`Unexpected field: ${err.field}`,
							),
						)
						return
					}
				}
				next(err)
				return
			}

			// ✅ Debug log
			const files = (req as any).files
			if (files && uploadConfig.useMemoryStorage) {
				console.log('Files processed with memory storage:', {
					keys: Object.keys(files),
					details: Object.entries(files).map(([key, value]: [string, any]) => ({
						field: key,
						count: Array.isArray(value) ? value.length : 1,
						hasBuffer: Array.isArray(value)
							? value.every((f: any) => f.buffer instanceof Buffer)
							: value.buffer instanceof Buffer,
					})),
				})
			}

			next()
		})
	}
}

export const createMultipleUploadConfig = (
	fieldName: string,
	maxFiles: number,
	fileSize: number,
	useMemoryStorage: boolean = false,
): UploadConfig => {
	return {
		fileSize,
		fields: [{ name: fieldName, maxCount: maxFiles }],
		useMemoryStorage,
	}
}
