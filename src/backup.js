const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

function backupFolder(folderPath) {
  const outputName = `backup-${Date.now()}.zip`;
  const outputPath = path.join('/data/backups', outputName);

  // đảm bảo folder tồn tại
  if (!fs.existsSync('/data/backups')) {
    fs.mkdirSync('/data/backups', { recursive: true });
  }

  const output = fs.createWriteStream(outputPath);
  const archive = archiver('zip', { zlib: { level: 9 } });

  output.on('close', () => {
    console.log('Backup created:', outputPath);
  });

  archive.on('error', (err) => {
    throw err;
  });

  archive.pipe(output);
  archive.directory(folderPath, false);
  archive.finalize();
}

module.exports = { backupFolder };
