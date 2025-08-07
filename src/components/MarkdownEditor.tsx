import React, { useState, useEffect } from 'react';
import { Eye, Edit3, Download, FileText, Code, Bold, Italic, Link } from 'lucide-react';
import MarkdownIt from 'markdown-it';

const MarkdownEditor: React.FC = () => {
  const [markdown, setMarkdown] = useState('');
  const [view, setView] = useState<'edit' | 'preview' | 'split'>('split');
  const [fileName, setFileName] = useState('document.md');
  
  const md = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: true
  });

  const sampleMarkdown = `# Welcome to Markdown Editor

This is a **powerful markdown editor** with live preview functionality, similar to Dillinger.

## Features

- Live preview with side-by-side editing
- Syntax highlighting
- Export functionality
- Professional formatting

### Text Formatting

You can make text **bold**, *italic*, or ***both***.

### Lists

#### Unordered Lists
- First item
- Second item
  - Nested item
  - Another nested item

#### Ordered Lists
1. First step
2. Second step
3. Third step

### Code

Inline code: \`const hello = "world";\`

Code blocks:
\`\`\`javascript
function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet("World"));
\`\`\`

### Links and Images

[Visit our website](https://example.com)

### Blockquotes

> This is a blockquote. It can span multiple lines and is great for highlighting important information or quotes.

### Tables

| Feature | Status | Notes |
|---------|--------|-------|
| Live Preview | ✅ | Working |
| Export | ✅ | Working |
| Syntax Highlighting | ✅ | Working |

---

Happy writing! 🚀`;

  useEffect(() => {
    if (!markdown) {
      setMarkdown(sampleMarkdown);
    }
  }, []);

  const downloadMarkdown = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadHtml = () => {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${fileName.replace('.md', '')}</title>
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            max-width: 800px;
            margin: 0 auto;
            padding: 2rem;
            color: #333;
        }
        h1, h2, h3, h4, h5, h6 { color: #2563eb; }
        code { 
            background: #f3f4f6;
            padding: 0.25rem 0.5rem;
            border-radius: 0.25rem;
            font-family: 'Monaco', 'Consolas', monospace;
        }
        pre { 
            background: #1f2937;
            color: #f9fafb;
            padding: 1rem;
            border-radius: 0.5rem;
            overflow-x: auto;
        }
        blockquote {
            border-left: 4px solid #e5e7eb;
            margin: 0;
            padding-left: 1rem;
            color: #6b7280;
        }
        table {
            border-collapse: collapse;
            width: 100%;
            margin: 1rem 0;
        }
        th, td {
            border: 1px solid #e5e7eb;
            padding: 0.5rem;
            text-align: left;
        }
        th { background: #f9fafb; }
    </style>
</head>
<body>
${md.render(markdown)}
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName.replace('.md', '.html');
    link.click();
    URL.revokeObjectURL(url);
  };

  const insertMarkdown = (syntax: string) => {
    const textarea = document.getElementById('markdown-editor') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selectedText = markdown.substring(start, end);
      const newText = markdown.substring(0, start) + syntax.replace('SELECTED', selectedText) + markdown.substring(end);
      setMarkdown(newText);
      
      // Restore cursor position
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + syntax.indexOf('SELECTED'), start + syntax.indexOf('SELECTED') + selectedText.length);
      }, 0);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Markdown Editor</h2>
        <p className="text-gray-600">Professional markdown editor with live preview and export options</p>
      </div>

      {/* Toolbar */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="filename.md"
            />
          </div>

          <div className="flex items-center space-x-2">
            {/* View Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setView('edit')}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  view === 'edit' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setView('split')}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  view === 'split' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Code className="h-4 w-4" />
              </button>
              <button
                onClick={() => setView('preview')}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  view === 'preview' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Eye className="h-4 w-4" />
              </button>
            </div>

            {/* Export Buttons */}
            <button
              onClick={downloadMarkdown}
              className="px-3 py-1 bg-indigo-600 text-white rounded text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center space-x-1"
            >
              <Download className="h-4 w-4" />
              <span>MD</span>
            </button>
            <button
              onClick={downloadHtml}
              className="px-3 py-1 bg-emerald-600 text-white rounded text-sm font-medium hover:bg-emerald-700 transition-colors flex items-center space-x-1"
            >
              <Download className="h-4 w-4" />
              <span>HTML</span>
            </button>
          </div>
        </div>

        {/* Formatting Toolbar */}
        {(view === 'edit' || view === 'split') && (
          <div className="flex items-center space-x-2 mt-3 pt-3 border-t border-gray-200">
            <button
              onClick={() => insertMarkdown('**SELECTED**')}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
              title="Bold"
            >
              <Bold className="h-4 w-4" />
            </button>
            <button
              onClick={() => insertMarkdown('*SELECTED*')}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
              title="Italic"
            >
              <Italic className="h-4 w-4" />
            </button>
            <button
              onClick={() => insertMarkdown('[SELECTED](url)')}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
              title="Link"
            >
              <Link className="h-4 w-4" />
            </button>
            <div className="h-4 w-px bg-gray-300"></div>
            <button
              onClick={() => insertMarkdown('# SELECTED')}
              className="px-2 py-1 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
              title="Heading 1"
            >
              H1
            </button>
            <button
              onClick={() => insertMarkdown('## SELECTED')}
              className="px-2 py-1 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
              title="Heading 2"
            >
              H2
            </button>
            <button
              onClick={() => insertMarkdown('- SELECTED')}
              className="px-2 py-1 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
              title="List"
            >
              List
            </button>
          </div>
        )}
      </div>

      {/* Editor/Preview */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden" style={{ height: '600px' }}>
        {view === 'edit' && (
          <textarea
            id="markdown-editor"
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            className="w-full h-full p-6 border-none resize-none focus:outline-none font-mono text-sm leading-relaxed"
            placeholder="Start writing your markdown here..."
          />
        )}

        {view === 'preview' && (
          <div className="h-full overflow-auto p-6 prose prose-lg max-w-none">
            <div dangerouslySetInnerHTML={{ __html: md.render(markdown) }} />
          </div>
        )}

        {view === 'split' && (
          <div className="flex h-full">
            <div className="w-1/2 border-r border-gray-200">
              <textarea
                id="markdown-editor"
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                className="w-full h-full p-6 border-none resize-none focus:outline-none font-mono text-sm leading-relaxed"
                placeholder="Start writing your markdown here..."
              />
            </div>
            <div className="w-1/2 overflow-auto p-6 prose prose-sm max-w-none">
              <div dangerouslySetInnerHTML={{ __html: md.render(markdown) }} />
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="flex justify-between text-sm text-gray-500">
        <span>{markdown.length} characters</span>
        <span>{markdown.split(/\s+/).filter(word => word.length > 0).length} words</span>
        <span>{markdown.split('\n').length} lines</span>
      </div>
    </div>
  );
};

export default MarkdownEditor;