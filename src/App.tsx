import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { ToastContainer, toast, Slide } from "react-toastify";

// ==================================================================================
// CONFIGURATION
// Developer can define valid file types here.
// Mime types: https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/MIME_types/Common_types
// ==================================================================================
const ACCEPTED_FILES = {
  "text/plain": [".txt", ".md", ".log"],
  "application/json": [".json"],
  // 'text/csv': ['.csv'], // Example: uncomment to accept CSV files
};

// ==================================================================================
// DUMMY PROCESSING FUNCTION
// This is where the developer will implement their own file processing logic.
// It receives the filename and its text content.
// It should return a string or JSX to be displayed in the output.
// ==================================================================================
async function processFileContent(filename: string, content: string) {
  // Simulate an asynchronous operation (e.g., API call, complex computation)
  await new Promise((resolve) => setTimeout(resolve, 500));

  // --- TODO: REPLACE THIS WITH YOUR OWN LOGIC ---
  const lineCount = content.split("\n").length;
  return `Processed "${filename}": Contains ${content.length} characters and ${lineCount} lines.`;
  // --- END OF USER LOGIC ---
}

function App() {
  const [files, setFiles] = useState<File[]>([]);
  const [processingOrder, setProcessingOrder] = useState<string[]>([]);
  const [outputContent, setOutputContent] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: any) => {
      // Handle rejected files with notifications
      fileRejections.forEach(({ file, errors }: any) => {
        errors.forEach((error: any) => {
          toast.error(`Error with ${file.name}: ${error.message}`);
        });
      });

      // Handle accepted files
      if (acceptedFiles.length > 0) {
        setFiles((prevFiles) => [...prevFiles, ...acceptedFiles]);
        setProcessingOrder((prevOrder) => [
          ...prevOrder,
          ...acceptedFiles.map((f) => f.name),
        ]);
        toast.success(`${acceptedFiles.length} file(s) accepted.`);
      }
    },
    []
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_FILES,
  });

  const readFileAsText = (file: File) => {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsText(file);
    });
  };

  const removeFileFromQueue = (filename: string) => {
    setFiles((prevFiles) => prevFiles.filter((file) => file.name !== filename));
    setProcessingOrder((prevOrder) =>
      prevOrder.filter((name) => name !== filename)
    );
    toast.info(`Removed ${filename} from the queue.`);
  };

  const handleProcessFiles = async () => {
    if (processingOrder.length === 0) {
      toast.warn("No files to process.");
      return;
    }

    setIsProcessing(true);

    // Reset the processing queue to remove ticks
    setProcessingOrder((prevOrder) =>
      prevOrder.map((name) => name.replace(/^✔\s*/, ""))
    );

    setOutputContent([]); // Clear previous output

    // Process files one by one in the user-defined order
    for (const filename of processingOrder) {
      const cleanFilename = filename.replace(/^✔\s*/, "");
      const file = files.find((f) => f.name === cleanFilename);
      if (!file) {
        toast.error(`File \"${cleanFilename}\" not found. Skipping.`);
        continue;
      }

      try {
        setProcessingOrder((prevOrder) =>
          prevOrder.map((name) => (name === cleanFilename ? `✔ ${name}` : name))
        );
        setOutputContent((prev) => [
          ...prev,
          `Processing \"${cleanFilename}\"...`,
        ]);
        const content = await readFileAsText(file);
        const result = await processFileContent(cleanFilename, content);
        setOutputContent((prev) => [...prev.slice(0, -1), result]);
        toast.info(`Successfully processed ${cleanFilename}`);
      } catch (error) {
        console.error("Error processing file:", error);
        const errorMessage = `Failed to process \"${cleanFilename}\": ${error.message}`;
        setOutputContent((prev) => [...prev.slice(0, -1), errorMessage]);
        toast.error(errorMessage);
      }
    }

    setIsProcessing(false);
  };

  const moveFile = (index: number, direction: number) => {
    const newOrder = [...processingOrder];
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= newOrder.length) {
      return; // Can't move outside bounds
    }

    // Swap elements
    [newOrder[index], newOrder[newIndex]] = [
      newOrder[newIndex],
      newOrder[index],
    ];
    setProcessingOrder(newOrder);
  };

  const clearAll = () => {
    setFiles([]);
    setProcessingOrder([]);
    setOutputContent([]);
    toast.info("Cleared all files and output.");
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col font-sans p-4 sm:p-8">
      <ToastContainer
        theme="dark"
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss={false} // Disable pause when window is not active
        draggable
        pauseOnHover
        transition={Slide}
      />

      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-100">
          File Drop Processor
        </h1>
        <p className="text-gray-400 mt-2">
          Drag and drop your text files, order them, and process.
        </p>
      </header>

      <main className="flex-grow container mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column: Dropzone and File List */}
        <div className="flex flex-col space-y-6">
          <div
            {...getRootProps()}
            className={`flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-lg cursor-pointer transition-colors
              ${
                isDragActive
                  ? "border-blue-400 bg-gray-700"
                  : "border-gray-600 hover:border-gray-500 hover:bg-gray-800"
              }`}
          >
            <input {...getInputProps()} />
            {isDragActive ? (
              <p className="text-lg text-blue-300">Drop the files here ...</p>
            ) : (
              <p className="text-lg text-gray-400">
                Drag 'n' drop some files here, or click to select files
              </p>
            )}
            <p className="text-sm text-gray-500 mt-2">
              Accepted types: .txt, .md, .log, .json
            </p>
          </div>

          <div className="bg-gray-800 rounded-lg p-4 h-full">
            <h2 className="text-xl font-semibold mb-3 border-b border-gray-700 pb-2">
              Processing Queue ({processingOrder.length})
            </h2>
            {processingOrder.length > 0 ? (
              <ul className="space-y-2">
                {processingOrder.map((filename, index) => (
                  <li
                    key={`${filename}-${index}`}
                    className="flex items-center justify-between bg-gray-700 p-2 rounded"
                  >
                    <span className="truncate" title={filename}>
                      {filename}
                    </span>
                    <div className="flex items-center space-x-2 flex-shrink-0 ml-4">
                      <button
                        onClick={() => moveFile(index, -1)}
                        disabled={index === 0}
                        className="px-2 py-1 text-sm bg-gray-600 rounded disabled:opacity-30 hover:bg-gray-500"
                      >
                        ↑
                      </button>
                      <button
                        onClick={() => moveFile(index, 1)}
                        disabled={index === processingOrder.length - 1}
                        className="px-2 py-1 text-sm bg-gray-600 rounded disabled:opacity-30 hover:bg-gray-500"
                      >
                        ↓
                      </button>
                      <button
                        onClick={() => removeFileFromQueue(filename)}
                        className="px-2 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-500"
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No files dropped yet.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Controls and Output */}
        <div className="flex flex-col space-y-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleProcessFiles}
              disabled={isProcessing || processingOrder.length === 0}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? "Processing..." : "Process Files"}
            </button>
            <button
              onClick={clearAll}
              disabled={isProcessing}
              className="w-full bg-gray-700 hover:bg-gray-600 text-gray-300 font-bold py-3 px-4 rounded-lg transition-colors disabled:opacity-50"
            >
              Clear All
            </button>
          </div>

          <div className="bg-black/50 rounded-lg p-4 flex-grow">
            <h2 className="text-xl font-semibold mb-3 border-b border-gray-700 pb-2">
              Output
            </h2>
            <pre className="w-full h-96 overflow-y-auto text-sm whitespace-pre-wrap font-mono bg-transparent">
              {outputContent.length > 0 ? (
                outputContent.join("\n")
              ) : (
                <span className="text-gray-500">
                  Processing output will appear here...
                </span>
              )}
            </pre>
          </div>
        </div>
      </main>

      <footer className="text-center mt-12 text-gray-500 text-sm">
        <p>
          <a
            href="https://github.com/andygock/file-drop-processor"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:underline"
          >
            GitHub
          </a>
          .
        </p>
      </footer>
    </div>
  );
}

export default App;
