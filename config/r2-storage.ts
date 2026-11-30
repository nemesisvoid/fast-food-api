import { S3Client } from '@aws-sdk/client-s3';
import { R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, S3_API_ENDPOINT } from './env.ts';

const s3 = new S3Client({
  region: 'auto', // Required by AWS SDK, not used by R2
  endpoint: S3_API_ENDPOINT,
  credentials: {
    // Provide your R2 Access Key ID and Secret Access Key
    accessKeyId: R2_ACCESS_KEY_ID as string,
    secretAccessKey: R2_SECRET_ACCESS_KEY as string,
  },
});

export default s3;
