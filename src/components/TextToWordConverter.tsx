import React, { useState } from 'react';
import { FileText, Download, Type, Bold, Italic, List } from 'lucide-react';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';

const TextToWordConverter: React.FC = () => {
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [fontSize, setFontSize] = useState(12);
  const [fontFamily, setFontFamily] = useState('Arial');

  const generateWordDocument = async () => {
    if (!text.trim()) return;

    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          // Title
          ...(title ? [new Paragraph({
            text: title,
            heading: HeadingLevel.HEADING_1,
            spacing: { after: 300 }
          })] : []),
          
          // Content paragraphs
          ...text.split('\n').filter(line => line.trim()).map(line => 
            new Paragraph({
              children: [
                new TextRun({
                  text: line,
                  font: fontFamily,
                  size: fontSize * 2, // Word uses half-points
                })
              ],
              spacing: { after: 200 }
            })
          )
        ]
      }]
    });

    try {
      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title || 'document'}.docx`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error generating document:', error);
    }
  };

  const insertSampleText = () => {
    setText(`Welcome to FileForge Pro

This is a sample document created from plain text. You can customize the formatting options and add your own content.

Key Features:
- Professional document formatting
- Customizable font settings
- Multiple paragraph support
- Easy-to-use interface

Getting Started:
1. Enter your text in the editor below
2. Customize formatting options
3. Click "Generate Word Document"
4. Download your formatted document

Your text will be converted into a professional Word document with proper formatting and structure.`);
    setTitle('Sample Document');
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Text to Word Converter</h2>
        <p className="text-gray-600">Transform plain text into professionally formatted Word documents</p>
      </div>

      {/* Formatting Options */}
      <div className="bg-gray-50 rounded-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Type className="h-5 w-5 text-gray-600" />
          <h3 className="font-medium text-gray-900">Formatting Options</h3>
        </div>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Document Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Enter document title"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Font Family
            </label>
            <select
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="Arial">Arial</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Calibri">Calibri</option>
              <option value="Georgia">Georgia</option>
              <option value="Verdana">Verdana</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Font Size
            </label>
            <select
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value={10}>10pt</option>
              <option value={11}>11pt</option>
              <option value={12}>12pt</option>
              <option value={14}>14pt</option>
              <option value={16}>16pt</option>
              <option value={18}>18pt</option>
            </select>
          </div>
        </div>
      </div>

      {/* Text Editor */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-gray-700">
            Document Content
          </label>
          <button
            onClick={insertSampleText}
            className="text-sm text-purple-600 hover:text-purple-700 font-medium"
          >
            Insert Sample Text
          </button>
        </div>
        
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full h-64 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
          placeholder="Enter your text content here... Each new line will become a separate paragraph in the Word document."
        />
        
        <div className="text-sm text-gray-500">
          {text.length} characters • {text.split('\n').filter(line => line.trim()).length} paragraphs
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={generateWordDocument}
        disabled={!text.trim()}
        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-6 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
      >
        <Download className="h-5 w-5" />
        <span>Generate Word Document</span>
      </button>

      {/* Preview */}
      {text && (
        <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Preview</span>
          </h4>
          <div className="prose max-w-none">
            {title && (
              <h1 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily }}>
                {title}
              </h1>
            )}
            <div style={{ fontFamily, fontSize: `${fontSize}px`, lineHeight: 1.6 }}>
              {text.split('\n').map((line, index) => (
                line.trim() ? (
                  <p key={index} className="mb-3 text-gray-800">
                    {line}
                  </p>
                ) : (
                  <br key={index} />
                )
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TextToWordConverter;