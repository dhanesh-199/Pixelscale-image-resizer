import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface CompareSliderProps {
  originalUrl: string;
  processedUrl: string;
  originalLabel?: string;
  processedLabel?: string;
  alt?: string;
}

export function CompareSlider({
  originalUrl,
  processedUrl,
  originalLabel = 'Original',
  processedLabel = 'Optimized',
  alt = 'Comparison between original and optimized image',
}: CompareSliderProps) {
  const [split, setSplit] = useState(50);

  return (
    <div className="w-full space-y-2.5">
      <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] overflow-hidden rounded-xl border border-slate-200 checker-bg select-none">
        {/* Processed image fills background */}
        <img
          src={processedUrl}
          alt={alt}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        />

        {/* Original image clipped to split percentage */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <img
            src={originalUrl}
            alt="Original uploaded image"
            className="w-full h-full object-contain"
          />
        </div>

        {/* Vertical divider line */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(15,23,42,0.4)] pointer-events-none"
          style={{ left: `${split}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white border border-slate-300 shadow-md flex items-center justify-center text-slate-700">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>

        {/* Subtle corner labels */}
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-900/75 text-white text-xs font-medium pointer-events-none">
          {originalLabel}
        </span>
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-blue-600/90 text-white text-xs font-medium pointer-events-none">
          {processedLabel}
        </span>

        {/* Accessible transparent range overlay */}
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label="Drag to compare original and optimized image"
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Drag handle to compare edges and compression detail</span>
        <span className="font-mono tabular-nums">{split}% original</span>
      </div>
    </div>
  );
}
