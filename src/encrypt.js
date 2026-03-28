const crypto = require('crypto');
const fs = require('fs');

const algorithm = 'aes-256-cbc';

function getKey(password) {
  return crypto.createHash('sha256').update(password).digest();
}

function encryptFile(filePath, password) {
  const key = getKey(password);
  const iv = Buffer.alloc(16, 0);

  const cipher = crypto.createCipheriv(algorithm, key, iv);

  const input = fs.createReadStream(filePath);
  const output = fs.createWriteStream(filePath + '.enc');

  input.pipe(cipher).pipe(output);

  output.on('finish', () => {
    console.log('🔐 Đã mã hóa:', filePath + '.enc');
  });
}

module.exports = encryptFile;
