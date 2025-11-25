import { startCli } from './cli/cli.js';
import { getParsedRows, rewriteFile, validateFile, validateRows } from './file/fileUtils.js';

const filePath = process.argv[2];
const isFileValid = validateFile(filePath);

if (!isFileValid) {
    process.exit(1);
}

const rows = getParsedRows(filePath);
const areRowsValid = validateRows(rows);

if (!areRowsValid) {
    process.exit(1);
}

rewriteFile(filePath, rows);

startCli(filePath);
