import readline from 'readline';
import { print } from '../utils.js';
import {
    ask,
    handleAddBook,
    handleExit,
    handleViewFile,
    libraryBanner,
    validateMenuChoice,
    verticalTypewriter,
} from './cliUtils.js';

export const startCli = async (filePath: string) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

    while (true) {
        console.clear();
        await verticalTypewriter(libraryBanner);

        print('\n1. Add new book');
        print('2. View file');
        print('3. Exit\n');

        const choice = await ask(rl, 'Choose an option: ', validateMenuChoice);

        switch (choice) {
            case '1':
                await handleAddBook(rl, filePath);
                break;
            case '2':
                await handleViewFile(rl, filePath);
                break;
            case '3':
                await handleExit(rl);
                break;
        }
    }
};
