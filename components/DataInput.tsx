import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';

interface DataInputProps {
  rawData: string;
  setRawData: (data: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
}

const DataInput: React.FC<DataInputProps> = ({ rawData, setRawData, onAnalyze, isLoading }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [fileNames, setFileNames] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const readFileAsTextOrBuffer = (file: File): Promise<string | ArrayBuffer> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result!);
        reader.onerror = () => reject(reader.error);
        
        if (file.name.endsWith('.csv') || file.type === 'text/csv') {
            reader.readAsText(file);
        } else if (file.name.endsWith('.xls') || file.name.endsWith('.xlsx')) {
            reader.readAsArrayBuffer(file);
        } else {
            reject(new Error("Unsupported file type"));
        }
    });
  };

  const processFiles = async (files: FileList) => {
    if (!files || files.length === 0) return;

    setFileNames([]);
    setError(null);
    let allData = '';
    const newFileNames: string[] = [];

    for (const file of Array.from(files)) {
      newFileNames.push(file.name);
      try {
        const fileContent = await readFileAsTextOrBuffer(file);
        let csvData = '';

        if (file.name.endsWith('.csv') || file.type === 'text/csv') {
            csvData = fileContent as string;
        } else if (file.name.endsWith('.xls') || file.name.endsWith('.xlsx')) {
            const workbook = XLSX.read(fileContent, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            csvData = XLSX.utils.sheet_to_csv(worksheet);
        } else {
            setError(`Unsupported file type: ${file.name}. Please upload only CSV or Excel files.`);
            setFileNames([]);
            return; 
        }

        allData += `\n### START OF FILE: ${file.name} ###\n`;
        allData += csvData.trim();
        allData += `\n### END OF FILE: ${file.name} ###\n`;

      } catch (err) {
          console.error("Error processing file:", file.name, err);
          setError(`Error processing file: ${file.name}. Please ensure it's a valid file.`);
          setFileNames([]);
          return;
      }
    }
    setRawData(allData.trim());
    setFileNames(newFileNames);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      processFiles(files);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files) {
      processFiles(files);
    }
  };

  return (
    <div className="bg-slate-800 p-6 rounded-lg shadow-lg">
      <h2 className="text-xl font-bold mb-4 text-cyan-400">1. Upload or Paste Data</h2>
      
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
        className="hidden"
        disabled={isLoading}
        multiple
      />

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isLoading && fileInputRef.current?.click()}
        className={`border-2 border-dashed  rounded-lg p-6 text-center ${isLoading ? 'cursor-not-allowed bg-slate-700/30' : 'cursor-pointer hover:border-cyan-500 hover:bg-slate-700/50'} ${isDragging ? 'border-cyan-400 bg-slate-700/50' : 'border-slate-600'} transition-all mb-4`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 mx-auto text-slate-500 mb-3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
        </svg>
        <p className="text-slate-400">Drag & drop CSV or Excel files here</p>
        <p className="text-slate-500 text-sm my-1">or</p>
        <span className="font-semibold text-cyan-500">Browse for files</span>
      </div>
      
      {fileNames.length > 0 && (
        <div className="text-center mb-4">
          <p className="text-green-400 text-sm font-medium mb-2">Successfully loaded {fileNames.length} file(s):</p>
          <ul className="text-green-300/80 text-xs max-w-md mx-auto">
            {fileNames.map(name => <li key={name} className="truncate">{name}</li>)}
          </ul>
        </div>
      )}
      {error && <p className="text-red-400 text-center text-sm mb-4">{error}</p>}
      
      <p className="text-slate-400 mb-2 text-center text-sm">...or paste your data here. Ensure the first row contains headers.</p>
      <textarea
        value={rawData}
        onChange={(e) => {
            setRawData(e.target.value);
            setFileNames([]);
            setError(null);
        }}
        placeholder={`Example:\nProduct,Region,Sales,Date\nWidget A,North,1500,2023-01-15\nWidget B,South,2200,2023-01-16`}
        className="w-full h-40 p-3 bg-slate-900 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow resize-y"
        disabled={isLoading}
      />
      <div className="mt-4 text-right">
        <button
          onClick={onAnalyze}
          disabled={isLoading || !rawData.trim()}
          className="px-6 py-2 bg-cyan-600 text-white font-semibold rounded-lg hover:bg-cyan-700 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-800"
        >
          {isLoading ? 'Analyzing...' : 'Generate Dashboard'}
        </button>
      </div>
    </div>
  );
};

export default DataInput;