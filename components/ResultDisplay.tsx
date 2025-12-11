
import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Copy, Check, Save, Image as ImageIcon, Download, FileText, File } from 'lucide-react';

interface ResultDisplayProps {
  content: string;
  imageUrl?: string;
  onSave?: () => void;
  isSaved?: boolean;
  title?: string;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ content, imageUrl, onSave, isSaved, title }) => {
  const [copied, setCopied] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getCleanFilename = (ext: string) => {
    const cleanTitle = (title || 'EduGenius_Export').replace(/[^a-z0-9]/gi, '_').toLowerCase();
    return `${cleanTitle}.${ext}`;
  };

  const handleExportTXT = () => {
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = getCleanFilename('txt');
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    setShowExportMenu(false);
  };

  const handleExportPDF = () => {
    if (!contentRef.current) return;
    
    // Check if html2pdf is available (loaded from CDN in index.html)
    const html2pdf = (window as any).html2pdf;
    
    if (html2pdf) {
      setIsExporting(true);
      const element = contentRef.current;
      const opt = {
        margin: [0.5, 0.5],
        filename: getCleanFilename('pdf'),
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
          scale: 2, 
          useCORS: true, 
          backgroundColor: '#0f172a', // Match app background
          logging: false
        },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
      };

      html2pdf().set(opt).from(element).save()
        .then(() => {
          setIsExporting(false);
          setShowExportMenu(false);
        })
        .catch((err: any) => {
          console.error("PDF Export failed:", err);
          setIsExporting(false);
          setShowExportMenu(false);
        });
    } else {
      console.warn("html2pdf library not loaded");
      alert("PDF export is currently unavailable.");
      setShowExportMenu(false);
    }
  };

  return (
    <div className="bg-slate-900 rounded-xl shadow-lg border border-slate-800 overflow-hidden flex flex-col h-full animate-fade-in relative">
      {/* Overlay for PDF exporting state */}
      {isExporting && (
        <div className="absolute inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center flex-col gap-3">
          <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-purple-200 font-medium">Generating PDF...</p>
        </div>
      )}

      <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950/30 z-20 relative">
        <h3 className="font-semibold text-slate-200 truncate pr-4">
          {title || "Generated Output"}
        </h3>
        <div className="flex gap-2">
          {onSave && (
            <button
              onClick={onSave}
              disabled={isSaved}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md transition-colors
                ${isSaved 
                  ? 'text-green-400 bg-green-900/20 cursor-default' 
                  : 'text-slate-400 hover:text-purple-400 hover:bg-slate-800 border border-transparent hover:border-slate-700'
                }`}
            >
              {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          )}
          
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-400 hover:text-purple-400 hover:bg-slate-800 rounded-md transition-colors border border-transparent hover:border-slate-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md transition-colors border 
                ${showExportMenu 
                  ? 'bg-slate-800 text-purple-400 border-slate-700' 
                  : 'text-slate-400 hover:text-purple-400 hover:bg-slate-800 border-transparent hover:border-slate-700'
                }`}
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </button>

            {showExportMenu && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-slate-900 border border-slate-700 rounded-lg shadow-xl overflow-hidden z-50 animate-fade-in">
                <div className="py-1">
                  <button
                    onClick={handleExportTXT}
                    className="flex items-center gap-3 w-full px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-purple-400 transition-colors text-left"
                  >
                    <FileText className="w-4 h-4" />
                    Export as Text
                  </button>
                  <button
                    onClick={handleExportPDF}
                    className="flex items-center gap-3 w-full px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-purple-400 transition-colors text-left"
                  >
                    <File className="w-4 h-4" />
                    Export as PDF
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
      
      <div 
        ref={contentRef}
        className="p-8 overflow-y-auto bg-slate-900 prose prose-invert prose-slate max-w-none scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900"
      >
        
        {imageUrl && (
          <div className="mb-8 rounded-lg overflow-hidden border border-slate-800 shadow-md not-prose">
            <img 
              src={imageUrl} 
              alt="Generated visual aid" 
              className="w-full h-auto object-cover max-h-96"
            />
            <div className="bg-slate-950 p-2 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
              <ImageIcon className="w-3 h-3" />
              AI Generated Visual Aid
            </div>
          </div>
        )}

        <ReactMarkdown
          components={{
            h1: ({node, ...props}) => <h1 className="text-3xl font-bold text-slate-100 mb-6 pb-2 border-b border-slate-800" {...props} />,
            h2: ({node, ...props}) => <h2 className="text-2xl font-semibold text-slate-200 mt-8 mb-4" {...props} />,
            h3: ({node, ...props}) => <h3 className="text-xl font-medium text-slate-200 mt-6 mb-3" {...props} />,
            ul: ({node, ...props}) => <ul className="list-disc list-outside ml-6 space-y-1 my-4 text-slate-300" {...props} />,
            ol: ({node, ...props}) => <ol className="list-decimal list-outside ml-6 space-y-1 my-4 text-slate-300" {...props} />,
            li: ({node, ...props}) => <li className="text-slate-300 pl-1" {...props} />,
            p: ({node, ...props}) => <p className="text-slate-300 leading-relaxed mb-4" {...props} />,
            blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-purple-500 pl-4 py-1 my-4 bg-purple-900/10 italic text-slate-400 rounded-r" {...props} />,
            code: ({node, ...props}) => <code className="bg-slate-800 text-purple-300 px-1.5 py-0.5 rounded text-sm font-mono" {...props} />,
            pre: ({node, ...props}) => <pre className="bg-slate-50 text-slate-900 border border-slate-200 p-4 rounded-lg overflow-x-auto my-4 text-sm font-mono shadow-inner" {...props} />
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
};

export default ResultDisplay;
