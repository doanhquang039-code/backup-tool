const extract = require('extract-zip');
const path = require('path');
const fs = require('fs');

async function restoreBackup(zipPath, targetFolder) {
  try {
    const absoluteTarget = path.resolve(targetFolder);
    
    if (!fs.existsSync(absoluteTarget)) {
      fs.mkdirSync(absoluteTarget, { recursive: true });
    }

    console.log(`Bắt đầu giải nén ${zipPath} vào ${absoluteTarget}...`);
    
    await extract(zipPath, { dir: absoluteTarget });
    
    console.log('✅ Khôi phục thành công!');
    return absoluteTarget;
  } catch (err) {
    console.error('❌ Lỗi khi giải nén:', err);
    throw err;
  }
}

module.exports = { restoreBackup };
