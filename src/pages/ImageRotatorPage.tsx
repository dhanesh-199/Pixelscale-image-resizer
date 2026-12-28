import { useEffect, useRef, useState } from 'react';
import { Download, FlipHorizontal2, FlipVertical2, RefreshCw, RotateCcw, RotateCw } from 'lucide-react';
import { ToolPageShell } from '../components/ToolPageShell';
import { DropZone } from '../components/DropZone';
import { SAMPLE_IMAGE } from '../lib/defaults';
import {
  buildOutputFilename,
  formatBytes,
  loadImageFromFile,
  loadImageFromUrl,
  processImageCanvas,
  triggerBlobDownload,
  type OutputMime,
  type ProcessedImageResult,
} from '../lib/imageProcessor';
import { trackEvent } from '../lib/analytics';

export function ImageRotatorPage() {
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState('');
  const [rotation, setRotation] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [format, setFormat] = useState<OutputMime>('image/jpeg');
  const [quality, setQuality] = useState(90);
  const [result, setResult] = useState<ProcessedImageResult | null>(null);

  const prevSrcUrl = useRef('');
  const prevResUrl = useRef('');

  useEffect(() => {
    return () => {
      if (prevSrcUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevSrcUrl.current);
      if (prevResUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevResUrl.current);
    };
  }, []);

  const handleFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const { img, objectUrl } = await loadImageFromFile(file);
    if (prevSrcUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevSrcUrl.current);
    prevSrcUrl.current = objectUrl;
    setSourceImg(img);
    setFileName(file.name);
    setRotation(0);
    setFlipX(false);
    setFlipY(false);
    trackEvent('image_upload', 'image-rotator');
  };

  const handleSample = async () => {
    const img = await loadImageFromUrl(SAMPLE_IMAGE);
    setSourceImg(img);
    setFileName('coastal-terrace-sample.jpg');
    setRotation(0);
    setFlipX(false);
    setFlipY(false);
    trackEvent('image_upload', 'image-rotator');
  };

  useEffect(() => {
    if (!sourceImg) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      const processed = await processImageCanvas(sourceImg, {
        width: sourceImg.naturalWidth,
        height: sourceImg.naturalHeight,
        format,
        quality,
        rotationDeg: rotation,
        flipX,
        flipY,
        backgroundColor: format === 'image/jpeg' ? '#ffffff' : undefined,
      });
      if (!active) {
        URL.revokeObjectURL(processed.url);
        return;
      }
      if (prevResUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevResUrl.current);
      prevResUrl.current = processed.url;
      setResult(processed);
    }, 80);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [sourceImg, rotation, flipX, flipY, format, quality]);

  const handleDownload = () => {
    if (!result) return;
    triggerBlobDownload(result.blob, buildOutputFilename(fileName, `rotated-${rotation}`, format));
    trackEvent('resize_complete', 'image-rotator');
    trackEvent('download_click', 'image-rotator');
  };

  return (
    <ToolPageShell
      toolId="image-rotator"
      title="Image Rotator & Flipper"
      subtitle="Fix sideways phone photos, straighten horizons with fine degree control, or mirror images horizontally and vertically."
      path="/image-rotator"
      metaTitle="Image Rotator & Flipper – Fix Photo Orientation | PixelScale"
      metaDescription="Rotate photos 90°, 180°, or custom angles and flip horizontally or vertically directly in your browser."
    >
      {!sourceImg ? (
        <DropZone onFiles={handleFiles} onUseSample={handleSample} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSourceImg(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Upload Another
              </button>
            </div>
            <div className="aspect-[4/3] rounded-xl border border-slate-200 checker-bg flex items-center justify-center overflow-hidden p-4">
              {result && (
                <img
                  src={result.url}
                  alt="Rotated preview"
                  className="max-w-full max-h-full object-contain"
                />
              )}
            </div>
            {result && (
              <p className="font-mono text-xs text-slate-600 tabular-nums">
                Output: {result.width} × {result.height} px · {formatBytes(result.size)}
              </p>
            )}
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-slate-900">Quick Rotate</p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  90° Left
                </button>
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCw className="w-4 h-4" />
                  90° Right
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-700">
                <label htmlFor="rot-angle">Custom Angle</label>
                <span className="font-mono tabular-nums">{rotation}°</span>
              </div>
              <input
                id="rot-angle"
                type="range"
                min={0}
                max={359}
                value={rotation}
                onChange={(e) => setRotation(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-slate-900">Mirror / Flip</p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setFlipX((v) => !v)}
                  className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border text-sm font-medium cursor-pointer ${
                    flipX ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <FlipHorizontal2 className="w-4 h-4" />
                  Flip Horizontal
                </button>
                <button
                  type="button"
                  onClick={() => setFlipY((v) => !v)}
                  className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border text-sm font-medium cursor-pointer ${
                    flipY ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <FlipVertical2 className="w-4 h-4" />
                  Flip Vertical
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <p className="text-sm font-semibold text-slate-900">Output Format</p>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { mime: 'image/jpeg', label: 'JPG' },
                    { mime: 'image/png', label: 'PNG' },
                    { mime: 'image/webp', label: 'WEBP' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.mime}
                    type="button"
                    onClick={() => setFormat(item.mime)}
                    className={`py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                      format === item.mime ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-700">
                <label htmlFor="rot-q">Quality</label>
                <span className="font-mono tabular-nums">{format === 'image/png' ? 'Lossless' : `${quality}%`}</span>
              </div>
              <input
                id="rot-q"
                type="range"
                min={20}
                max={100}
                disabled={format === 'image/png'}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-blue-600 disabled:opacity-40"
              />
            </div>

            <button
              type="button"
              onClick={handleDownload}
              disabled={!result}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Download Rotated Image
            </button>
          </div>
        </div>
      )}
    </ToolPageShell>
  );
}
