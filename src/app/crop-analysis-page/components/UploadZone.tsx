'use client';
import { useCallback, useRef, useState } from 'react';
import { Upload, X, ZoomIn, Camera } from 'lucide-react';

interface UploadZoneProps {
  onImageUpload: (dataUrl: string, file?: File) => void;
  uploadedImage: string | null;
  onReset: () => void;
}

export default function UploadZone({ onImageUpload, uploadedImage, onReset }: UploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        onImageUpload(e.target.result as string, file);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  if (uploadedImage) {
    return (
      <div className="relative rounded-2xl overflow-hidden border-2 border-green-200 bg-green-50 fade-in">
        <img
          src={uploadedImage}
          alt="Uploaded crop leaf for disease analysis"
          className="w-full h-64 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span className="bg-white/90 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full">
            ✅ ছবি আপলোড সম্পন্ন
          </span>
          <button
            onClick={onReset}
            className="bg-white/90 hover:bg-white text-red-500 p-1.5 rounded-full transition-colors"
            title="ছবি মুছে নতুন আপলোড করুন"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => fileInputRef.current?.click()}
      className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
        isDragging
          ? 'border-green-500 bg-green-50 scale-[1.01]'
          : 'border-green-200 bg-green-50/50 hover:border-green-400 hover:bg-green-50'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />
      <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <Upload size={28} className="text-green-600" />
      </div>
      <p className="text-base font-semibold text-gray-700 mb-1">ছবি টেনে আনুন বা ক্লিক করুন</p>
      <p className="text-sm text-gray-400 mb-4">JPG, PNG, WEBP • সর্বোচ্চ ১০ MB</p>
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          className="flex items-center gap-2 bg-green-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-green-700 transition-colors"
          onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
        >
          <Camera size={15} />
          ক্যামেরা থেকে তুলুন
        </button>
        <button
          type="button"
          className="flex items-center gap-2 bg-white border border-green-200 text-green-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-green-50 transition-colors"
          onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
        >
          <ZoomIn size={15} />
          গ্যালারি থেকে বেছে নিন
        </button>
      </div>
      {isDragging && (
        <div className="absolute inset-0 bg-green-500/10 rounded-2xl flex items-center justify-center">
          <p className="text-green-700 font-bold text-lg">ছবি ছেড়ে দিন</p>
        </div>
      )}
    </div>
  );
}