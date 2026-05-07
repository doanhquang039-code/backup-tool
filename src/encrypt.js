const crypto = require('crypto');
const fs = require('fs');

const algorithm = 'aes-256-cbc';

function getKey(password) {
  return crypto.createHash('sha256').update(password).digest();
}

function encryptFile(filePath, password) {
  return new Promise((resolve, reject) => {
    const key = getKey(password);
    const iv = Buffer.alloc(16, 0);

    const cipher = crypto.createCipheriv(algorithm, key, iv);

    const input = fs.createReadStream(filePath);
    const outputPath = filePath + '.enc';
    const output = fs.createWriteStream(outputPath);

    input.pipe(cipher).pipe(output);

    output.on('finish', () => {
      console.log('🔐 Đã mã hóa:', outputPath);
      resolve(outputPath);
    });

    input.on('error', reject);
    output.on('error', reject);
  });
}

module.exports = encryptFile;
