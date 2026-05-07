const cron = require('node-cron');
const { backupFolder } = require('./backup');
const encryptFile = require('./encrypt');
const { uploadToS3 } = require('./s3');

function startDaemon(cronExpression, folderPath, options) {
  console.log(`Bắt đầu chạy nền (Daemon mode)`);
  console.log(`- Biểu thức Cron: ${cronExpression}`);
  console.log(`- Thư mục sao lưu: ${folderPath}`);
  if (options.password) console.log(`- Bật mã hóa`);
  if (options.upload) console.log(`- Bật upload lên S3`);
  
  if (!cron.validate(cronExpression)) {
    console.error("❌ Biểu thức cron không hợp lệ!");
    process.exit(1);
  }

  console.log(`⏳ Đang chờ đến lịch trình tiếp theo...`);

  cron.schedule(cronExpression, async () => {
    console.log(`\n[${new Date().toLocaleString()}] 🚀 Kích hoạt tiến trình sao lưu định kỳ...`);
    try {
      let finalPath = await backupFolder(folderPath, options.out);
      
      if (options.password) {
        console.log("Mã hóa backup...");
        finalPath = await encryptFile(finalPath, options.password);
      }
      
      if (options.upload) {
        await uploadToS3(finalPath, options.bucket);
      }
      console.log(`[${new Date().toLocaleString()}] ✅ Sao lưu định kỳ hoàn tất! Tiếp tục chờ đợi...`);
    } catch (error) {
      console.error(`[${new Date().toLocaleString()}] ❌ Lỗi trong quá trình sao lưu định kỳ:`, error);
    }
  });
}

module.exports = { startDaemon };
