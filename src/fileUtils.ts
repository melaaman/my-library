import fs from 'fs';
import path from 'path';
import { print } from './utils.js';

const parseRows = (input: string): string[] => input.trim().split('\n').filter(Boolean);

const extractYear = (row: string) => Number(row.split('/')[3] ?? 0);

const validateTextFile = (filePath: string) => {
    return path.extname(filePath).toLowerCase() === '.txt';
};

const getInvalidRows = (rows: string[]): string[] => {
    return rows.filter((row) => {
        const parts = row.split('/');

        if (parts.length !== 4) return true;

        if (parts.some((part) => part === '')) return true;

        const ISBN = parts[2];
        const year = parts[3];
        return isNaN(Number(ISBN)) || isNaN(Number(year));
    });
};

export const validateFile = (filePath: string) => {
    if (!filePath) {
        console.warn('⚠️ File missing! Please provide a file path as a command-line argument.');
        return false;
    }

    if (!fs.existsSync(filePath)) {
        console.warn(`⚠️ File does not exist in path: ${filePath}`);
        return false;
    }

    if (!validateTextFile(filePath)) {
        console.warn(`⚠️ Invalid file type. Expected a .txt file but got: ${filePath}`);
        return false;
    }

    return true;
};

export const validateRows = (rows: string[]) => {
    const invalidRows = getInvalidRows(rows);

    if (invalidRows.length > 0) {
        console.warn(
            '⚠️ Unable to update the database because some rows are invalid. ' +
                'Ensure that all items exist and that the ISBN and the publishing year are valid numbers.'
        );

        print('Invalid rows:');
        for (const row of invalidRows) {
            print(` - ${row}`);
        }

        return false;
    }

    return true;
};

export const dedupeAndSortRows = (rows: string[]): string[] => {
    const uniqueRows = [...new Set(rows)];

    return uniqueRows.sort((a, b) => {
        const yearA = extractYear(a);
        const yearB = extractYear(b);
        return yearA - yearB;
    });
};

export const getParsedRows = (filePath: string) => {
    const raw = fs.readFileSync(filePath, 'utf8').trim();

    if (!raw) {
        return [];
    }

    return parseRows(raw);
};

export const rewriteFile = (filePath: string, rows: string[]): void => {
    try {
        const sortedRows = dedupeAndSortRows(rows);
        const newData = sortedRows.join('\n') + '\n';

        fs.writeFileSync(filePath, newData);
    } catch (err) {
        console.error(`❌ Error reading or writing file: ${filePath}`, err);
    }
};

export const updateFile = (filePath: string, newRow: string): void => {
    try {
        const currentParsedRows = getParsedRows(filePath);

        currentParsedRows.push(newRow);

        const sortedRows = dedupeAndSortRows(currentParsedRows);
        const newData = sortedRows.join('\n') + '\n';

        fs.writeFileSync(filePath, newData);
    } catch (err) {
        console.error(`❌ Error reading or writing file: ${filePath}`, err);
    }
};

export const listFileContent = (filePath: string): void => {
    try {
        const parsedRows = getParsedRows(filePath);

        if (!parsedRows) {
            print('\nLibrary is empty 😢 \n');
        } else {
            print('\n📚 Library Content:\n');
            parsedRows.forEach((row, index) => {
                const parts = row.split('/');
                const [title, author, isbn, year] = parts;
                print(
                    `${index + 1}. Title: ${title}, Author: ${author}, ISBN: ${isbn}, Year: ${year}`
                );
            });
        }

        print('\n--- End of Library ---\n');
    } catch (err) {
        console.error(`❌ Error reading file: ${filePath}`, err);
    }
};
