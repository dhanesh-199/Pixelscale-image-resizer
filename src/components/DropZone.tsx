import { useRef, useState } from 'react';
import { ImagePlus, Upload } from 'lucide-react';
import { isSupportedImageFile } from '../lib/imageProcessor';

interface DropZoneProps {
  onFiles: (files: File[]) => void;
  onUseSample?: () => void;
  multiple?: boolean;
  accept?: string;
  label?: string;
  hint?: string;
}

export function DropZone({
  onFiles,
  onUseSample,
  multiple = false,
  accept = 'image/jpeg,image/png,image/webp,image/gif',
  label = 'Drop an image here or browse from your device',
  hint = 'Supports JPG, JPEG, PNG, WEBP, and GIF. Processed privately inside your browser.',
}: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  const handleIncoming = (fileList: FileList | null) => {
    setError('');
    if (!fileList || fileList.length === 0) return;
    const valid: File[] = [];
    for (const file of Array.from(fileList)) {
      if (isSupportedImageFile(file)) {
        valid.push(file);
      }
    }
    if (valid.length === 0) {
      setError('Please choose a valid JPG, JPEG, PNG, WEBP, or GIF image file.');
      return;
    }
    onFiles(multiple ? valid : [valid[0]]);
  };

  return (
    <div className="w-full">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleIncoming(e.dataTransfer.files);
        }}
        className={`relative rounded-xl border-2 border-dashed px-6 py-12 sm:py-16 text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
          dragging
            ? 'border-blue-500 bg-blue-50/60'
            : 'border-slate-300 bg-slate-50/60 hover:border-blue-400 hover:bg-blue-50/25'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => {
            handleIncoming(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
          aria-label="Choose image file"
        />

        <div className="mx-auto w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-blue-600 mb-4">
          {dragging ? <ImagePlus className="w-6 h-6" /> : <Upload className="w-6 h-6" />}
        </div>

        <p className="font-display text-base sm:text-lg font-semibold text-slate-900 mb-1.5">
          {label}
        </p>
        <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
          {hint}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors">
            {multiple ? 'Select Images' : 'Select Image'}
          </span>
          {onUseSample && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUseSample();
              }}
              className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Try Sample Photo
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
          {error}
        </p>
      )}
    </div>
  );
}
