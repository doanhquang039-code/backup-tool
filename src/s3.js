require('dotenv').config();
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const fs = require('fs');
const path = require('path');

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'ap-southeast-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

async function uploadToS3(filePath, bucketName) {
  const targetBucket = bucketName || process.env.AWS_S3_BUCKET;
  
  if (!targetBucket) {
    throw new Error('Chưa cấu hình AWS_S3_BUCKET trong .env hoặc không truyền bucketName');
  }

  const fileName = path.basename(filePath);
  const fileStream = fs.createReadStream(filePath);

  const uploadParams = {
    Bucket: targetBucket,
    Key: `backups/${fileName}`,
    Body: fileStream,
  };

  try {
    console.log(`Đang tải lên ${fileName} tới S3 bucket: ${targetBucket}...`);
    const data = await s3Client.send(new PutObjectCommand(uploadParams));
    console.log(`✅ Tải lên thành công!`);
    return data;
  } catch (err) {
    console.error('❌ Lỗi tải lên S3:', err);
    throw err;
  }
}

module.exports = { uploadToS3 };
