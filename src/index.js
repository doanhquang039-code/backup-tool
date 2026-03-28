console.log("ARGS:", process.argv);
const { backupFolder } = require('./backup');

const args = process.argv;

console.log("ARGS:", args);

const command = args[2];
const folderPath = args[3];

if (command === 'backup') {
  if (!folderPath) {
    console.log("Please provide folder path");
    process.exit(1);
  }

  console.log("Running backup for:", folderPath);
  backupFolder(folderPath);
} else {
  console.log("Unknown command");
}
