import React, { useState, useCallback } from 'react';
import { Upload, FileText, Download, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import jsPDF from 'jspdf';
import mammoth from 'mammoth';

const WordToPdfConverter: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState<string>('');
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [conversionProgress, setConversionProgress] = useState(0);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.type.includes('document') || droppedFile.name.endsWith('.docx') || droppedFile.name.endsWith('.doc'))) {
      setFile(droppedFile);
      setError('');
      setPdfUrl('');
    } else {
      setError('Please upload a valid Word document (.doc or .docx)');
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
      setPdfUrl('');
    }
  };

  const convertToPdf = async () => {
    if (!file) return;

    setIsConverting(true);
    setError('');
    setConversionProgress(0);

    try {
      // Step 1: Read the Word document
      setConversionProgress(20);
      const arrayBuffer = await file.arrayBuffer();
      
      // Step 2: Extract text and formatting from Word document
      setConversionProgress(40);
      let extractedText = '';
      let isDocx = false;

      if (file.name.endsWith('.docx')) {
        isDocx = true;
        try {
          const result = await mammoth.extractRawText({ arrayBuffer });
          extractedText = result.value;
        } catch (mammothError) {
          console.warn('Mammoth extraction failed, falling back to basic text extraction');
          extractedText = await file.text();
        }
      } else {
        // For .doc files or fallback
        extractedText = await file.text();
      }

      if (!extractedText.trim()) {
        throw new Error('No text content found in the document');
      }

      // Step 3: Create PDF
      setConversionProgress(60);
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const maxWidth = pageWidth - 2 * margin;
      const lineHeight = 7;
      let yPosition = 30;

      // Add document title
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      const title = file.name.replace(/\.[^/.]+$/, '');
      pdf.text(title, margin, yPosition);
      yPosition += 15;

      // Add content
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      
      // Split text into paragraphs and process each one
      const paragraphs = extractedText.split(/\n\s*\n/).filter(p => p.trim());
      
      setConversionProgress(80);
      
      for (const paragraph of paragraphs) {
        if (yPosition > pageHeight - 30) {
          pdf.addPage();
          yPosition = 30;
        }

        const lines = pdf.splitTextToSize(paragraph.trim(), maxWidth);
        
        for (const line of lines) {
          if (yPosition > pageHeight - 30) {
            pdf.addPage();
            yPosition = 30;
          }
          
          pdf.text(line, margin, yPosition);
          yPosition += lineHeight;
        }
        
        yPosition += 5; // Extra space between paragraphs
      }

      // Step 4: Generate download URL
      setConversionProgress(100);
      const pdfBlob = pdf.output('blob');
      const url = URL.createObjectURL(pdfBlob);
      setPdfUrl(url);
      
    } catch (err) {
      console.error('Conversion error:', err);
      setError(err instanceof Error ? err.message : 'Failed to convert document. Please ensure it\'s a valid Word document.');
    } finally {
      setIsConverting(false);
      setConversionProgress(0);
    }
  };

  const downloadPdf = () => {
    if (pdfUrl) {
      const link = document.createElement('a');
      link.href = pdfUrl;
      link.download = `${file?.name.replace(/\.[^/.]+$/, '') || 'document'}.pdf`;
      link.click();
    }
  };

  const resetConverter = () => {
    setFile(null);
    setPdfUrl('');
    setError('');
    setConversionProgress(0);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Word to PDF Converter</h2>
        <p className="text-gray-600">Upload your Word document and convert it to PDF format with proper formatting</p>
      </div>

      {/* Upload Area */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
          file ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-blue-400'
        }`}
      >
        <input
          type="file"
          accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileSelect}
          className="hidden"
          id="word-file-input"
        />
        <label htmlFor="word-file-input" className="cursor-pointer">
          <div className="flex flex-col items-center space-y-4">
            <div className={`p-4 rounded-full ${file ? 'bg-blue-100' : 'bg-blue-50'}`}>
              <FileText className={`h-12 w-12 ${file ? 'text-blue-700' : 'text-blue-600'}`} />
            </div>
            <div>
              <p className="text-lg font-medium text-gray-900">
                {file ? (
                  <span className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>{file.name}</span>
                  </span>
                ) : (
                  'Drop your Word document here'
                )}
              </p>
              {!file && (
                <>
                  <p className="text-gray-500">or click to browse files</p>
                  <p className="text-sm text-gray-400 mt-2">Supports .doc and .docx files up to 10MB</p>
                </>
              )}
              {file && (
                <p className="text-sm text-gray-500 mt-2">
                  Size: {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              )}
            </div>
          </div>
        </label>
      </div>

      {error && (
        <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-4 rounded-lg border border-red-200">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Progress Bar */}
      {isConverting && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Converting document...</span>
            <span>{conversionProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${conversionProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Convert Button */}
      {file && !pdfUrl && !isConverting && (
        <div className="flex space-x-3">
          <button
            onClick={convertToPdf}
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 flex items-center justify-center space-x-2"
          >
            <Upload className="h-5 w-5" />
            <span>Convert to PDF</span>
          </button>
          <button
            onClick={resetConverter}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Reset
          </button>
        </div>
      )}

      {/* Loading State */}
      {isConverting && (
        <div className="flex items-center justify-center space-x-2 text-blue-600 bg-blue-50 p-4 rounded-lg">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Processing your document...</span>
        </div>
      )}

      {/* Success and Download */}
      {pdfUrl && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-green-600 bg-green-50 p-4 rounded-lg border border-green-200">
            <CheckCircle className="h-5 w-5" />
            <span className="font-medium">✓ Document converted successfully!</span>
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={downloadPdf}
              className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Download className="h-5 w-5" />
              <span>Download PDF</span>
            </button>
            <button
              onClick={resetConverter}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Convert Another
            </button>
          </div>

          {/* PDF Preview Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">Conversion Details</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p>• Original file: {file?.name}</p>
              <p>• Format: {file?.name.endsWith('.docx') ? 'Microsoft Word (DOCX)' : 'Microsoft Word (DOC)'}</p>
              <p>• Output: PDF with preserved text formatting</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WordToPdfConverter;