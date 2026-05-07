#!/usr/bin/env node

const { Command } = require('commander');
const { backupFolder } = require('./backup');
const encryptFile = require('./encrypt');
const decryptFile = require('./decrypt');
const { restoreBackup } = require('./restore');
const { uploadToS3 } = require('./s3');
const { startDaemon } = require('./daemon');

const program = new Command();

program
  .name('backup-tool')
  .description('CLI tool for backing up, restoring, encrypting, decrypting, uploading files, and scheduling backups.')
  .version('1.0.0');

program
  .command('backup <folderPath>')
  .description('Backup a folder into a zip file')
  .option('-p, --password <password>', 'Encrypt the backup with a password after zipping')
  .option('-o, --out <path>', 'Output directory for backups')
  .option('-u, --upload', 'Upload the final backup file to S3')
  .option('-b, --bucket <bucket>', 'S3 Bucket name (overrides .env)')
  .action(async (folderPath, options) => {
    try {
      console.log("Running backup for:", folderPath);
      let finalPath = await backupFolder(folderPath, options.out);
      
      if (options.password) {
        console.log("Encrypting backup...");
        finalPath = await encryptFile(finalPath, options.password);
      }
      
      if (options.upload) {
        await uploadToS3(finalPath, options.bucket);
      }
    } catch (error) {
      console.error("Backup failed:", error);
    }
  });

program
  .command('daemon <folderPath>')
  .description('Start a background daemon to run scheduled backups')
  .requiredOption('-c, --cron <expression>', 'Cron expression (e.g. "0 2 * * *")')
  .option('-p, --password <password>', 'Encrypt the backup with a password after zipping')
  .option('-o, --out <path>', 'Output directory for backups')
  .option('-u, --upload', 'Upload the final backup file to S3')
  .option('-b, --bucket <bucket>', 'S3 Bucket name (overrides .env)')
  .action((folderPath, options) => {
    startDaemon(options.cron, folderPath, options);
  });

program
  .command('restore <zipPath> <targetFolder>')
  .description('Restore a folder from a backup zip (or enc) file')
  .option('-p, --password <password>', 'Decrypt the file before restoring if it is encrypted')
  .action(async (zipPath, targetFolder, options) => {
    try {
      let extractPath = zipPath;
      if (options.password) {
        console.log("Decrypting backup...");
        extractPath = await decryptFile(zipPath, options.password);
      }
      await restoreBackup(extractPath, targetFolder);
    } catch (error) {
      console.error("Restore failed:", error);
    }
  });

program
  .command('encrypt <filePath> <password>')
  .description('Encrypt a file')
  .action(async (filePath, password) => {
    try {
      await encryptFile(filePath, password);
    } catch (error) {
      console.error("Encryption failed:", error);
    }
  });

program
  .command('decrypt <filePath> <password>')
  .description('Decrypt a file')
  .action(async (filePath, password) => {
    try {
      await decryptFile(filePath, password);
    } catch (error) {
      console.error("Decryption failed:", error);
    }
  });

program
  .command('upload <filePath>')
  .description('Upload a file to S3')
  .option('-b, --bucket <bucket>', 'S3 Bucket name (overrides .env)')
  .action(async (filePath, options) => {
    try {
      await uploadToS3(filePath, options.bucket);
    } catch (error) {
      console.error("Upload failed:", error);
    }
  });

program.parse();
