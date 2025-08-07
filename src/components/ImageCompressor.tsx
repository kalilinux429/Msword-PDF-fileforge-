import React, { useState, useCallback } from 'react';
import { Upload, Image as ImageIcon, Download, Loader2, Settings } from 'lucide-react';

const ImageCompressor: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [compressedImage, setCompressedImage] = useState<string>('');
  const [isCompressing, setIsCompressing] = useState(false);
  const [quality, setQuality] = useState(80);
  const [originalSize, setOriginalSize] = useState(0);
  const [compressedSize, setCompressedSize] = useState(0);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith('image/')) {
      setFile(droppedFile);
      setOriginalSize(droppedFile.size);
      setCompressedImage('');
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setOriginalSize(selectedFile.size);
      setCompressedImage('');
    }
  };

  const compressImage = async () => {
    if (!file) return;

    setIsCompressing(true);

    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions while maintaining aspect ratio
        const maxWidth = 1920;
        const maxHeight = 1080;
        let { width, height } = img;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width *= ratio;
          height *= ratio;
        }

        canvas.width = width;
        canvas.height = height;

        ctx?.drawImage(img, 0, 0, width, height);

        // Convert to blob with quality setting
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            setCompressedImage(url);
            setCompressedSize(blob.size);
          }
          setIsCompressing(false);
        }, 'image/jpeg', quality / 100);
      };

      img.src = URL.createObjectURL(file);
    } catch (error) {
      setIsCompressing(false);
    }
  };

  const downloadImage = () => {
    if (compressedImage) {
      const link = document.createElement('a');
      link.href = compressedImage;
      link.download = `compressed_${file?.name || 'image.jpg'}`;
      link.click();
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const compressionRatio = originalSize && compressedSize 
    ? ((originalSize - compressedSize) / originalSize * 100).toFixed(1)
    : 0;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Image Compressor</h2>
        <p className="text-gray-600">Reduce image file size while maintaining visual quality</p>
      </div>

      {/* Upload Area */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-emerald-400 transition-colors cursor-pointer"
      >
        <input
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
          id="image-file-input"
        />
        <label htmlFor="image-file-input" className="cursor-pointer">
          <div className="flex flex-col items-center space-y-4">
            <div className="p-4 bg-emerald-50 rounded-full">
              <ImageIcon className="h-12 w-12 text-emerald-600" />
            </div>
            <div>
              <p className="text-lg font-medium text-gray-900">
                {file ? file.name : 'Drop your image here'}
              </p>
              <p className="text-gray-500">or click to browse files</p>
              <p className="text-sm text-gray-400 mt-2">Supports JPG, PNG, WebP, and more</p>
            </div>
          </div>
        </label>
      </div>

      {/* Quality Settings */}
      {file && (
        <div className="bg-gray-50 rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Settings className="h-5 w-5 text-gray-600" />
            <h3 className="font-medium text-gray-900">Compression Settings</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quality: {quality}%
              </label>
              <input
                type="range"
                min="10"
                max="100"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>High compression</span>
                <span>Best quality</span>
              </div>
            </div>
            {originalSize > 0 && (
              <div className="text-sm text-gray-600">
                Original size: {formatFileSize(originalSize)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Compress Button */}
      {file && !compressedImage && (
        <button
          onClick={compressImage}
          disabled={isCompressing}
          className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-3 px-6 rounded-lg font-medium hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
        >
          {isCompressing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Compressing...</span>
            </>
          ) : (
            <>
              <Upload className="h-5 w-5" />
              <span>Compress Image</span>
            </>
          )}
        </button>
      )}

      {/* Results */}
      {compressedImage && (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Original */}
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Original</h4>
              <img
                src={URL.createObjectURL(file!)}
                alt="Original"
                className="w-full h-48 object-cover rounded-lg border"
              />
              <p className="text-sm text-gray-600">{formatFileSize(originalSize)}</p>
            </div>

            {/* Compressed */}
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Compressed</h4>
              <img
                src={compressedImage}
                alt="Compressed"
                className="w-full h-48 object-cover rounded-lg border"
              />
              <p className="text-sm text-gray-600">{formatFileSize(compressedSize)}</p>
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-green-800 font-medium">
              ✓ Compression completed! Reduced by {compressionRatio}%
            </p>
          </div>

          <button
            onClick={downloadImage}
            className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
          >
            <Download className="h-5 w-5" />
            <span>Download Compressed Image</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ImageCompressor;