# CLI Library Manager

A command-line application for managing a text-based library database.

## Requirements

- **Node.js v22** or newer

## Installation

Install dependencies:

    npm install

Build the project:

    npm run build

## Running the Application

Start the program by providing the path to a `.txt` file that serves as your library database:

    npm start path/to/myLibrary.txt

## File Format

Each line in the file must follow this structure:

    Title/Author/ISBN/PublishingYear

### Row Format

- **ISBN** must be **10 or 13 digits**
- **Publishing year** must be a valid number

### Example

    The Hobbit/J.R.R. Tolkien/9780261103344/1937

## Empty or Reset Libraries

If the `.txt` file is empty, the application simply starts with an empty library.
