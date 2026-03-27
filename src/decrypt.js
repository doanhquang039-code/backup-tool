const crypto = require('crypto');
const fs = require('fs');

const algorithm = 'aes-256-cbc';

function getKey(password) {
  return crypto.createHash('sha256').update(password).digest();
}

function decryptFile(filePath, password) {
  const key = getKey(password);
  const iv = Buffer.alloc(16, 0);

  const decipher = crypto.createDecipheriv(algorithm, key, iv);

  const input = fs.createReadStream(filePath);
  const output = fs.createWriteStream(filePath.replace('.enc', ''));

  input.pipe(decipher).pipe(output);

  output.on('finish', () => {
    console.log('🔓 Đã giải mã:', output.path);
  });
}

module.exports = decryptFile;