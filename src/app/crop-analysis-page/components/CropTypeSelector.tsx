'use client';
import type { CropType } from './CropAnalysisMain';

const crops: { id: CropType; label: string; emoji: string; labelEn: string }[] = [
  { id: 'rice', label: 'ধান', emoji: '🌾', labelEn: 'Rice' },
  { id: 'potato', label: 'আলু', emoji: '🥔', labelEn: 'Potato' },
  { id: 'tomato', label: 'টমেটো', emoji: '🍅', labelEn: 'Tomato' },
  { id: 'wheat', label: 'গম', emoji: '🌿', labelEn: 'Wheat' },
  { id: 'onion', label: 'পেঁয়াজ', emoji: '🧅', labelEn: 'Onion' },
  { id: 'chili', label: 'মরিচ', emoji: '🌶️', labelEn: 'Chili' },
];

interface CropTypeSelectorProps {
  selectedCrop: CropType;
  onSelect: (crop: CropType) => void;
}

export default function CropTypeSelector({ selectedCrop, onSelect }: CropTypeSelectorProps) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
      {crops.map((crop) => (
        <button
          key={crop.id}
          onClick={() => onSelect(crop.id)}
          className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all duration-150 active:scale-95 ${
            selectedCrop === crop.id
              ? 'border-green-500 bg-green-50 shadow-md shadow-green-100'
              : 'border-green-100 bg-white hover:border-green-300 hover:bg-green-50'
          }`}
        >
          <span className="text-2xl">{crop.emoji}</span>
          <div className="text-center">
            <p className={`text-xs font-bold leading-tight ${selectedCrop === crop.id ? 'text-green-700' : 'text-gray-700'}`}>
              {crop.label}
            </p>
            <p className="text-xs text-gray-400">{crop.labelEn}</p>
          </div>
          {selectedCrop === crop.id && (
            <div className="w-2 h-2 bg-green-500 rounded-full" />
          )}
        </button>
      ))}
    </div>
  );
}