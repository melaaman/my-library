import fs from 'fs';
import { Mock } from 'vitest';
import { dedupeAndSortRows, getParsedRows, validateFile, validateRows } from '../file/fileUtils.js';

const HOBBIT = 'The Hobbit/J.R.R. Tolkien/9780261103344/1937';
const PRIDE_AND_PREJUDICE = 'Pride and Prejudice/Jane Austen/9781503290563/1813';
const MOCKINGBIRD = 'To Kill a Mockingbird/Harper Lee/9780061120084/1960';
const EIGHTY_FOUR = '1984/George Orwell/9780451524935/1949';
const BRAVE_NEW_WORLD = 'Brave New World/Aldous Huxley/9780060850524/1932';

let consoleLogSpy: Mock;
let consoleWarnSpy: Mock;
let consoleErrorSpy: Mock;

describe('fileUtils', () => {
    beforeEach(() => {
        consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
        consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
        consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('validateFile', () => {
        it('should log warning if argument not given', () => {
            const result = validateFile('');

            expect(result).toBe(false);
            expect(consoleWarnSpy).toHaveBeenCalledWith(
                expect.stringContaining(
                    'File missing! Please provide a file path as a command-line argument.'
                )
            );
        });

        it('should log warning if file does not exist', () => {
            vi.spyOn(fs, 'existsSync').mockReturnValue(false);

            const result = validateFile('nonexistent.txt');

            expect(result).toBe(false);
            expect(consoleWarnSpy).toHaveBeenCalledWith(
                expect.stringContaining('File does not exist in path: nonexistent.txt')
            );
        });

        it('should log warning if file not text file', () => {
            vi.spyOn(fs, 'existsSync').mockReturnValue(true);

            const result = validateFile('nonexistent.docs');

            expect(result).toBe(false);
            expect(consoleWarnSpy).toHaveBeenCalledWith(
                expect.stringContaining('Invalid file type. Expected a .txt file but go')
            );
        });

        it('should return true if file exists and is valid', () => {
            vi.spyOn(fs, 'existsSync').mockReturnValue(true);

            const result = validateFile('existent.txt');

            expect(result).toBe(true);
            expect(consoleWarnSpy).not.toHaveBeenCalled();
            expect(consoleErrorSpy).not.toHaveBeenCalled();
        });
    });

    describe('validateRows', () => {
        it('should return true when input is correct', () => {
            const rows = [HOBBIT, PRIDE_AND_PREJUDICE, MOCKINGBIRD, EIGHTY_FOUR, BRAVE_NEW_WORLD];

            const result = validateRows(rows);

            expect(result).toBe(true);
            expect(consoleWarnSpy).not.toHaveBeenCalled();
        });

        it('should return false when some rows are invalid', () => {
            const invalidRow = 'Bad/Row/123/abc';
            const rows = [HOBBIT, invalidRow, BRAVE_NEW_WORLD];

            const result = validateRows(rows);

            expect(result).toBe(false);
            expect(consoleWarnSpy).toHaveBeenCalledWith(
                expect.stringContaining(
                    'Unable to update the database because some rows are invalid.'
                )
            );
            expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('Bad/Row/123/abc'));
        });

        it.each(['Incomplete/Row/12345', 'Item/Empty//12345', '///'])(
            'should return false when row has missing parts',
            (invalidRow) => {
                const rows = [HOBBIT, invalidRow, PRIDE_AND_PREJUDICE];

                const result = validateRows(rows);

                expect(result).toBe(false);
                expect(consoleWarnSpy).toHaveBeenCalledWith(
                    expect.stringContaining(
                        'Unable to update the database because some rows are invalid.'
                    )
                );
                expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining(invalidRow));
            }
        );

        it('should return false when row has invalid year', () => {
            const invalidRows = ['Some/Invalid/Row/x'];
            const result = validateRows(invalidRows);

            expect(result).toBe(false);
            expect(consoleWarnSpy).toHaveBeenCalledWith(
                expect.stringContaining(
                    'Unable to update the database because some rows are invalid.'
                )
            );
            expect(consoleLogSpy).toHaveBeenCalledWith(
                expect.stringContaining('Some/Invalid/Row/x')
            );
        });

        it.each(['Some/Invalid/ISBN/1234', 'Some/Invalid/111111111/1234'])(
            'should return false when row has invalid ISBN',
            (invalidRow) => {
                const result = validateRows([invalidRow]);

                expect(result).toBe(false);
                expect(consoleWarnSpy).toHaveBeenCalledWith(
                    expect.stringContaining(
                        'Unable to update the database because some rows are invalid.'
                    )
                );
                expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining(invalidRow));
            }
        );

        it('should return true when input is empty', () => {
            const result = validateRows([]);

            expect(result).toBe(true);
            expect(consoleWarnSpy).not.toHaveBeenCalled();
        });
    });

    describe('dedupeAndSortRows', () => {
        it('should sort rows by year ascending', () => {
            const input = [HOBBIT, PRIDE_AND_PREJUDICE, MOCKINGBIRD, EIGHTY_FOUR, BRAVE_NEW_WORLD];
            const expected = [
                PRIDE_AND_PREJUDICE,
                BRAVE_NEW_WORLD,
                HOBBIT,
                EIGHTY_FOUR,
                MOCKINGBIRD,
            ];

            const result = dedupeAndSortRows(input);

            expect(result).toEqual(expected);
        });

        it('should remove duplicate rows', () => {
            const input = [HOBBIT, PRIDE_AND_PREJUDICE, HOBBIT, MOCKINGBIRD, MOCKINGBIRD];
            const expected = [PRIDE_AND_PREJUDICE, HOBBIT, MOCKINGBIRD];

            const result = dedupeAndSortRows(input);

            expect(result).toEqual(expected);
        });

        it('should handle empty input', () => {
            const result = dedupeAndSortRows([]);
            expect(result).toEqual([]);
        });

        it('should correctly sort rows with the same year', () => {
            const row1 = 'Book1/Author1/123/2000';
            const row2 = 'Book2/Author2/456/2000';
            const row3 = 'Book3/Author3/789/1999';

            const input = [row1, row2, row3];
            const expected = [row3, row1, row2];

            const result = dedupeAndSortRows(input);

            expect(result).toEqual(expected);
        });
    });

    describe('getParsedRows', () => {
        it('should return empty array when file is empty', () => {
            vi.spyOn(fs, 'readFileSync').mockReturnValue('');

            const result = getParsedRows('fake/path.txt');

            expect(result).toEqual([]);
        });

        it('should return parsed rows with valid data', () => {
            const rows = [HOBBIT, MOCKINGBIRD];

            vi.spyOn(fs, 'readFileSync').mockReturnValue(rows.join('\n'));

            const result = getParsedRows('fake/path.txt');

            expect(result).toEqual(rows);
        });

        it('should return parsed rows even if invalid data', () => {
            const invalidRows = ['Bad/Row/123/abc', 'Another/Invalid/Row/x', '////'];

            vi.spyOn(fs, 'readFileSync').mockReturnValue(invalidRows.join('\n'));

            const result = getParsedRows('fake/path.txt');

            expect(result).toEqual(invalidRows);
        });

        it('should remove empty rows from results', () => {
            const rows = ['', HOBBIT, '', MOCKINGBIRD, ''];

            vi.spyOn(fs, 'readFileSync').mockReturnValue(rows.join('\n'));

            const result = getParsedRows('fake/path.txt');
            const expectedResult = [HOBBIT, MOCKINGBIRD];

            expect(result).toEqual(expectedResult);
        });
    });
});
