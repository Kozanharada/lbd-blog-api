import { Storage } from '@google-cloud/storage'

import { config } from '../config'

const storage = new Storage({
	keyFilename: config.google.storage.credentials,
	projectId: config.google.storage.projectId,
})

const bucketName = config.google.storage.bucket ?? ''
const bucket = storage.bucket(bucketName)

export { storage, bucket }
