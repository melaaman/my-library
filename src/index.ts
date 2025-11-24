import { getParsedRows, rewriteFile, validateFile, validateRows } from './fileUtils.js';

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
