const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

function backupFolder(folderPath, outDir = '/data/backups') {
  return new Promise((resolve, reject) => {
    const outputName = `backup-${Date.now()}.zip`;
    const outputPath = path.join(outDir, outputName);

    // đảm bảo folder tồn tại
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }

    const output = fs.createWriteStream(outputPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => {
      console.log('Backup created:', outputPath);
      resolve(outputPath);
    });

    archive.on('error', (err) => {
      reject(err);
    });

    archive.pipe(output);
    archive.directory(folderPath, false);
    archive.finalize();
  });
}

module.exports = { backupFolder };
