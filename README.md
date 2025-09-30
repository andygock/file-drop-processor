# Vite React File Drop Processor Template

A minimalistic, robust template for a React application that processes text files via drag-and-drop. Built with Vite, React 19, TailwindCSS 4, React-Dropzone, and React-Toastify.

## Features

- Drag and Drop: Modern file dropzone powered by `react-dropzone`.
- Configurable File Types: Easily define which file types are accepted in `src/App.jsx`.
- Sequential Processing: Files are processed one at a time, in a user-defined order.
- Customizable Order: Users can re-order the processing queue before starting.
- Robust Error Handling: Notifications for file type rejections and processing errors via `react-toastify`.
- Minimalist Monochrome UI: Styled with the latest alpha version of TailwindCSS 4.
- Developer-Friendly: A clear, commented `processFileContent` function for you to implement your custom logic.

## Tech Stack

- Vite: Next-generation front-end tooling
- React: v19.0.0
- React-Dropzone: v14.3.8
- TailwindCSS: v4.0.0-alpha.13
- React-Toastify: v11.0.5
- Package Manager: `pnpm`

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [pnpm](https://pnpm.io/installation)

### Installation and Setup

1. Clone the repository or copy the files:

    ```bash
    # If this were a git repo
    # git clone https://github.com/andygock/file-drop-processor.git
    # cd vite-react-file-drop-processor
    ```

2. Install dependencies using `pnpm`:

    ```bash
    pnpm install
    ```

3. Start the development server:

    ```bash
    pnpm dev
    ```

    The application will be running at `http://localhost:5173`.

## Customization

This template is designed to be easily customized.

### File Type Configuration

Open `src/App.jsx` and modify the `ACCEPTED_FILES` constant to change which file types are allowed. The keys are MIME types and the values are arrays of file extensions.

```javascript
const ACCEPTED_FILES = {
  'text/plain': ['.txt', '.md', '.log'],
  'application/json': ['.json'],
  // 'text/csv': ['.csv'], // Example: uncomment to accept CSV files
};
```
