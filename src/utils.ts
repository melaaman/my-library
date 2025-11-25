export const parseRows = (input: string): string[] => input.trim().split('\n').filter(Boolean);

export const print = (message: string) => {
    console.log(message);
};
