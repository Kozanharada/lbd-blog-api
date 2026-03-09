import fsPromises from 'fs/promises'
import { type Readable } from 'stream'
import { format } from 'util'

import { config } from '../config'
import { ERROR_CODE, type MulterFile } from '../interface'
import { bucket } from '../lib/gcs'
import { AppError } from '../middleware'

export interface GCSMetadata {
	destination: string
	public: boolean
	resumable: boolean
	metadata: {
		contentType: string
	}
}

/**
 * Uploads a file to Google Cloud Storage.
 *
 * @param {MulterFile} file - The file to be uploaded, containing a buffer and metadata.
 * @param {GCSMetadata} params - Metadata for the upload, including destination, public access, resumable, and content type.
 *
 * @returns {Promise<string | null>} - A promise that resolves to the URL of the uploaded file, or null if the upload fails.
 *
 * @throws Will throw an error if the file buffer is undefined, if there is a stream write error, or if there is a general server error during upload.
 */

export const uploadObject = async (
	file: MulterFile,
	params: GCSMetadata,
): Promise<string | null> => {
	try {
		const blob = bucket.file(params.destination)

		const blobStream = blob.createWriteStream({
			resumable: params.resumable ?? false,
			metadata: {
				contentType: params.metadata.contentType ?? file.mimetype,
				cacheControl: 'no-cache, no-store, must-revalidate',
			},
		})

		return new Promise((resolve, reject) => {
			const cleanUp = async () => {
				if (file.path) {
					try {
						await fsPromises.unlink(file.path)
					} catch (err) {
						console.error('Gagal menghapus file lokal:', err)
					}
				}
			}

			blobStream.on('error', async (error) => {
				console.error('GCS upload error:', error)
				await cleanUp()
				reject(
					new AppError(
						ERROR_CODE.INTERNAL_SERVER_ERROR.code,
						`Upload failed: ${error?.message}`,
					),
				)
			})

			blobStream.on('finish', async () => {
				await cleanUp()
				const url = format(
					`${config.google.storage.url}/${bucket.name}/${params.destination}`,
				)
				resolve(url)
			})

			try {
				if (!file.buffer) {
					throw new Error('File buffer is undefined')
				}
				blobStream.end(file.buffer)
			} catch (writeError: any) {
				console.error('Error writing to stream:', writeError)
				void cleanUp().finally(() => {
					reject(new Error(`Stream write failed: ${writeError.message}`))
				})
			}
		})
	} catch (error) {
		// Clean up jika error di luar Promise
		if (file.path) {
			fsPromises.unlink(file.path).catch((err) => {
				console.error('Gagal menghapus file lokal:', err)
			})
		}
		throw error instanceof Error
			? error
			: new Error(ERROR_CODE.INTERNAL_SERVER_ERROR.message)
	}
}

/**
 * Checks if a file exists in the Google Cloud Storage bucket.
 *
 * @param {string} fileName - The name of the file to check existence for.
 * @returns {Promise<boolean>} - A Promise that resolves to true if the file exists, otherwise false.
 * @throws Will throw an error if there is a server error.
 */
export const isObjectExist = async (fileName: string): Promise<boolean> => {
	try {
		const file = bucket.file(fileName)
		const [exists] = await file.exists()

		return exists
	} catch (err: any) {
		console.error('Error checking object existence:', err)
		// throw new AppError(ERROR_CODE.INTERNAL_SERVER_ERROR.code, err.message)
		return false
	}
}

export const getFileBuffer = async (fileName: string): Promise<Buffer> => {
	const stream = await getFileStream(fileName)
	if (!stream) {
		console.error(`File not found: ${fileName}`)
		throw new Error(`File not found: ${fileName}`)
	}

	const chunks: Buffer[] = []
	for await (const chunk of stream) {
		chunks.push(chunk)
	}
	return Buffer.concat(chunks)
}

export const getFileStream = async (
	fileName: string,
): Promise<Readable | null> => {
	try {
		const exists = await isObjectExist(fileName)
		if (!exists) throw new Error(ERROR_CODE.NOT_FOUND.message)

		return bucket.file(fileName).createReadStream()
	} catch (error) {
		throw error instanceof Error
			? error
			: new Error(ERROR_CODE.INTERNAL_SERVER_ERROR.message)
	}
}

/**
 * Retrieves metadata for a file in the Google Cloud Storage bucket.
 *
 * @param {string} fileName - The name of the file to retrieve metadata for.
 * @returns {Promise<object | null>} - A Promise that resolves to the metadata of the file,
 *                                     or null if the file does not exist.
 */
export const getFileMetadata = async (
	fileName: string,
): Promise<object | null> => {
	try {
		const exists = await isObjectExist(fileName)
		if (!exists) throw new Error(ERROR_CODE.NOT_FOUND.message)

		const [metadata] = await bucket.file(fileName).getMetadata()
		return metadata
	} catch (error) {
		throw error instanceof Error
			? error
			: new Error(ERROR_CODE.INTERNAL_SERVER_ERROR.message)
	}
}

/**
 * Copies a file from the source location to the destination location within the storage bucket.
 *
 * @param {string} sourceFile - The name of the file to copy.
 * @param {string} destinationFile - The name of the destination file.
 * @throws Will throw an error if the source file does not exist or if there is a server error.
 * @returns {Promise<void>} - Resolves when the file has been successfully copied.
 */
export const copyObject = async (
	sourceFile: string,
	destinationFile: string,
): Promise<void> => {
	try {
		const exists = await isObjectExist(sourceFile)
		if (!exists) throw new Error('File not found: ' + sourceFile)

		await bucket.file(sourceFile).copy(bucket.file(destinationFile))
	} catch (error) {
		throw error instanceof Error
			? error
			: new Error(ERROR_CODE.INTERNAL_SERVER_ERROR.message)
	}
}

/**
 * Deletes a file from the storage bucket.
 *
 * @param {string} fileName - The name of the file to delete.
 * @throws Will throw an error if the file does not exist or if there is a server error.
 * @returns {Promise<void>} - Resolves when the file has been successfully deleted.
 */
export const removeObject = async (fileName: string): Promise<void> => {
	try {
		const exists = await isObjectExist(fileName)
		if (exists) {
			await bucket.file(fileName).delete()
		}
	} catch (error) {
		throw error instanceof Error
			? error
			: new Error(ERROR_CODE.INTERNAL_SERVER_ERROR.message)
	}
}

export const getPublicFile = (folder: string, filename: string) => {
	return `${config.google.storage.url}/${config.google.storage.bucket}/${config.google.storage.folder}/${folder}/${filename}`
}
