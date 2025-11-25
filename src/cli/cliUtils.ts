import readline from 'readline';
import { listFileContent, updateFile } from '../file/fileUtils.js';
import { parseRows, print, validateISBN } from '../utils.js';

export const libraryBanner = `
██▓        ██▓    ▄▄▄▄       ██▀███      ▄▄▄          ██▀███     ▓██   ██▓
▓██▒       ▓██▒   ▓█████▄    ▓██ ▒ ██▒   ▒████▄       ▓██ ▒ ██▒    ▒██  ██▒
▒██░       ▒██▒   ▒██▒ ▄██   ▓██ ░▄█ ▒   ▒██  ▀█▄     ▓██ ░▄█ ▒     ▒██ ██░
▒██░       ░██░   ▒██░█▀     ▒██▀▀█▄     ░██▄▄▄▄██    ▒██▀▀█▄       ░ ▐██▓░
░██████▒   ░██░   ░▓█  ▀█▓   ░██▓ ▒██▒    ▓█   ▓██▒   ░██▓ ▒██▒     ░ ██▒▓░
░ ▒░▓  ░   ░▓     ░▒▓███▀▒   ░ ▒▓ ░▒▓░    ▒▒   ▓▒█░   ░ ▒▓ ░▒▓░      ██▒▒▒ 
░ ░ ▒  ░    ▒ ░   ▒░▒   ░      ░▒ ░ ▒░     ▒   ▒▒ ░     ░▒ ░ ▒░    ▓██ ░▒░ 
 ░ ░       ▒ ░    ░    ░      ░░   ░      ░   ▒        ░░   ░     ▒ ▒ ░░  
   ░  ░    ░      ░            ░              ░  ░      ░         ░ ░     
                       ░                                          ░ ░      
`;

export const goodbyBanner = `
  ▄████     ▒█████      ▒█████     ▓█████▄     ▄▄▄▄      ▓██   ██▓   ▓█████ 
 ██▒ ▀█▒   ▒██▒  ██▒   ▒██▒  ██▒   ▒██▀ ██▌   ▓█████▄     ▒██  ██▒   ▓█   ▀ 
▒██░▄▄▄░   ▒██░  ██▒   ▒██░  ██▒   ░██   █▌   ▒██▒ ▄██     ▒██ ██░   ▒███   
░▓█  ██▓   ▒██   ██░   ▒██   ██░   ░▓█▄   ▌   ▒██░█▀       ░ ▐██▓░   ▒▓█  ▄ 
░▒▓███▀▒   ░ ████▓▒░   ░ ████▓▒░   ░▒████▓    ░▓█  ▀█▓     ░ ██▒▓░   ░▒████▒
 ░▒   ▒    ░ ▒░▒░▒░    ░ ▒░▒░▒░     ▒▒▓  ▒    ░▒▓███▀▒      ██▒▒▒    ░░ ▒░ ░
  ░   ░      ░ ▒ ▒░      ░ ▒ ▒░     ░ ▒  ▒    ▒░▒   ░     ▓██ ░▒░     ░ ░  ░
░ ░   ░    ░ ░ ░ ▒     ░ ░ ░ ▒      ░ ░  ░     ░    ░     ▒ ▒ ░░        ░   
      ░        ░ ░         ░ ░        ░        ░          ░ ░           ░  ░
                                    ░               ░     ░ ░                
`;

export const verticalTypewriter = async (text: string) => {
    const lines = parseRows(text);

    print('\n');
    for (const line of lines) {
        print('\x1b[38;5;19m' + line + '\x1b[0m');
        await new Promise((resolve) => setTimeout(resolve, 100));
    }
};

export const validateNotEmpty = (v: string) => (v ? null : 'Input cannot be empty');

export const validateNumber = (v: string) => (/^\d+$/.test(v) ? null : 'Please enter a number');

export const validateISBNMessage = (isbn: string): string | null => {
    return validateISBN(isbn) ? null : 'ISBN must be a number with exactly 10 or 13 digits';
};

export const validateMenuChoice = (v: string) =>
    ['1', '2', '3'].includes(v) ? null : 'Please enter 1, 2, or 3';

export const validateEmpty = (v: string) => (v === '' ? null : 'Please just press ENTER');

export const validateYesNo = (v: string) =>
    ['y', 'n'].includes(v.toLowerCase()) ? null : 'Please enter y or n';

export const ask = async (
    rl: readline.Interface,
    question: string,
    validator?: (input: string) => string | null
): Promise<string> => {
    return new Promise((resolve) => {
        const loop = () => {
            rl.question(question, (input) => {
                const trimmed = input.trim();
                const error = validator ? validator(trimmed) : null;
                if (error) {
                    rl.write(`❌ ${error}\n`);
                    loop();
                } else {
                    resolve(trimmed);
                }
            });
        };
        loop();
    });
};

export const askYesNo = async (rl: readline.Interface, question: string): Promise<'y' | 'n'> => {
    const answer = await ask(rl, question, validateYesNo);
    return answer.toLowerCase() as 'y' | 'n';
};

export const askEnter = async (rl: readline.Interface): Promise<void> => {
    await ask(rl, 'Press ENTER to return to menu.', validateEmpty);
};

export const handleAddBook = async (rl: readline.Interface, filePath: string) => {
    console.clear();
    const title = await ask(rl, 'Book name: ', validateNotEmpty);
    const author = await ask(rl, 'Author: ', validateNotEmpty);
    const ISBN = await ask(rl, 'ISBN: ', validateISBNMessage);
    const year = await ask(rl, 'Publishing year: ', validateNumber);

    const newRow = `${title}/${author}/${ISBN}/${year}`;
    console.log(`\n📚 Book entry: ${newRow}`);

    const saveAnswer = await askYesNo(rl, 'Do you want to save the book to db? (y/n): ');
    if (saveAnswer === 'y') {
        updateFile(filePath, newRow);
        console.log('💾 Saved.');
    } else {
        console.log('❌ Not saved.');
    }

    await askEnter(rl);
};

export const handleViewFile = async (rl: readline.Interface, filePath: string) => {
    console.clear();
    listFileContent(filePath);
    await askEnter(rl);
};

export const handleExit = async (rl: readline.Interface) => {
    console.clear();
    await verticalTypewriter(goodbyBanner);
    rl.close();
    process.exit(0);
};
