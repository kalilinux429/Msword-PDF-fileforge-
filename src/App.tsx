import React, { useState } from 'react';
import { FileText, Image, FileDown, Edit3, Upload, Download, Check, AlertCircle } from 'lucide-react';
import WordToPdfConverter from './components/WordToPdfConverter';
import ImageCompressor from './components/ImageCompressor';
import TextToWordConverter from './components/TextToWordConverter';
import MarkdownEditor from './components/MarkdownEditor';

type TabType = 'word-to-pdf' | 'image-compress' | 'text-to-word' | 'markdown-editor';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('word-to-pdf');

  const tabs = [
    {
      id: 'word-to-pdf' as TabType,
      label: 'Word to PDF',
      icon: FileDown,
      description: 'Convert MS Word documents to PDF format'
    },
    {
      id: 'image-compress' as TabType,
      label: 'Image Compressor',
      icon: Image,
      description: 'Compress images while maintaining quality'
    },
    {
      id: 'text-to-word' as TabType,
      label: 'Text to Word',
      icon: FileText,
      description: 'Convert plain text to MS Word documents'
    },
    {
      id: 'markdown-editor' as TabType,
      label: 'Markdown Editor',
      icon: Edit3,
      description: 'Edit and format markdown files with live preview'
    }
  ];

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'word-to-pdf':
        return <WordToPdfConverter />;
      case 'image-compress':
        return <ImageCompressor />;
      case 'text-to-word':
        return <TextToWordConverter />;
      case 'markdown-editor':
        return <MarkdownEditor />;
      default:
        return <WordToPdfConverter />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg">
                <Upload className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">FileForge Pro</h1>
                <p className="text-sm text-gray-500">Professional File Processing Suite</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-600">
              <Check className="h-4 w-4 text-green-500" />
              <span>Secure • Fast • Professional</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-0" aria-label="Tabs">
              {tabs.map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 group relative min-w-0 overflow-hidden py-4 px-6 text-center text-sm font-medium hover:bg-gray-50 focus:z-10 transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'text-blue-600 bg-blue-50 border-b-2 border-blue-600'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <div className="flex flex-col items-center space-y-2">
                      <IconComponent className={`h-5 w-5 ${
                        activeTab === tab.id ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'
                      }`} />
                      <span className="font-medium">{tab.label}</span>
                      <span className="text-xs text-gray-400 hidden lg:block">{tab.description}</span>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6 lg:p-8">
            {renderActiveComponent()}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-16 bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-gray-500 text-sm">
              © 2025 FileForge Pro. Built with modern web technologies for professional file processing.
            </p>
            <div className="flex justify-center space-x-6 mt-4">
              <span className="text-xs text-gray-400">✓ Client-side processing</span>
              <span className="text-xs text-gray-400">✓ No data uploaded to servers</span>
              <span className="text-xs text-gray-400">✓ Privacy focused</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;