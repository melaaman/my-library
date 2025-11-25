export const parseRows = (input: string): string[] => input.trim().split('\n').filter(Boolean);

export const print = (message: string) => {
    console.log(message);
};

export const validateISBN = (isbn: string): boolean => {
    return /^\d{10}$|^\d{13}$/.test(isbn);
};
