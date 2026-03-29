import { Client } from 'minio';
import { PassThrough } from 'stream';

const minioEndpoint = process.env.MINIO_ENDPOINT || 'minio';
const minioPort = Number(process.env.MINIO_PORT || 9000);
const minioUseSSL = String(process.env.MINIO_USE_SSL || 'false').toLowerCase() === 'true';
const minioAccessKey = process.env.MINIO_ACCESS_KEY || 'minioadmin';
const minioSecretKey = process.env.MINIO_SECRET_KEY || 'minioadmin';
const bucketName = process.env.MINIO_BUCKET || 'visitation-assets';
const minioBasePath = (process.env.MINIO_BASE_PATH || '').replace(/^\/+|\/+$/g, '');

const client = new Client({
	endPoint: minioEndpoint,
	port: minioPort,
	useSSL: minioUseSSL,
	accessKey: minioAccessKey,
	secretKey: minioSecretKey
});

let isBucketReady = false;

const bucketPolicy = {
	Version: '2012-10-17',
	Statement: [
		{
			Effect: 'Allow',
			Principal: {
				AWS: ['*']
			},
			Action: ['s3:GetObject'],
			Resource: [`arn:aws:s3:::${bucketName}/*`]
		}
	]
};

const ensureBucket = async () => {
	if (isBucketReady) return;

	const exists = await client.bucketExists(bucketName);
	if (!exists) {
		await client.makeBucket(bucketName, 'us-east-1');
	}

	// Keep object URLs fetchable without signed URLs.
	await client.setBucketPolicy(bucketName, JSON.stringify(bucketPolicy));
	isBucketReady = true;
};

const buildObjectName = (objectName) => {
	const normalizedObjectName = String(objectName || '').replace(/^\/+/, '');
	return minioBasePath ? `${minioBasePath}/${normalizedObjectName}` : normalizedObjectName;
};

const upload = async (filePath, options = {}) => {
	await ensureBucket();

	const metadata = {};
	if (options.metadata?.cacheControl) {
		metadata['Cache-Control'] = options.metadata.cacheControl;
	}

	await client.fPutObject(bucketName, buildObjectName(options.destination), filePath, metadata);
};

const file = (objectName) => ({
	delete: async () => {
		await ensureBucket();
		await client.removeObject(bucketName, buildObjectName(objectName));
	},
	move: async (newObjectName) => {
		await ensureBucket();
		const currentObjectName = buildObjectName(objectName);
		const nextObjectName = buildObjectName(newObjectName);
		await client.copyObject(bucketName, nextObjectName, `/${bucketName}/${currentObjectName}`);
		await client.removeObject(bucketName, currentObjectName);
	},
	createReadStream: () => {
		const out = new PassThrough();
		client.getObject(bucketName, buildObjectName(objectName), (error, dataStream) => {
			if (error) {
				out.emit('error', error);
				return;
			}
			dataStream.pipe(out);
		});
		return out;
	}
});

const bucket = {
	upload,
	file,
	ensureBucket,
	bucketName,
	basePath: minioBasePath
};

export default bucket;
