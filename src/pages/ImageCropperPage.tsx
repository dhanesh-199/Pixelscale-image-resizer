import { useEffect, useRef, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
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
} from '../lib/imageProcessor';
import { trackEvent } from '../lib/analytics';

const RATIOS = [
  { label: 'Free', value: 0 },
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
  { label: '9:16', value: 9 / 16 },
  { label: '3:2', value: 3 / 2 },
];

export function ImageCropperPage() {
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);

  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropW, setCropW] = useState(800);
  const [cropH, setCropH] = useState(600);
  const [ratio, setRatio] = useState(0);
  const [format, setFormat] = useState<OutputMime>('image/jpeg');
  const [quality, setQuality] = useState(88);
  const [exporting, setExporting] = useState(false);
  const [lastSize, setLastSize] = useState<number | null>(null);

  const prevUrl = useRef('');

  useEffect(() => {
    return () => {
      if (prevUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevUrl.current);
    };
  }, []);

  const initImage = (img: HTMLImageElement, url: string, name: string) => {
    setSourceImg(img);
    setSourceUrl(url);
    setFileName(name);
    setOrigW(img.naturalWidth);
    setOrigH(img.naturalHeight);
    const padX = Math.round(img.naturalWidth * 0.1);
    const padY = Math.round(img.naturalHeight * 0.1);
    setCropX(padX);
    setCropY(padY);
    setCropW(Math.max(1, img.naturalWidth - padX * 2));
    setCropH(Math.max(1, img.naturalHeight - padY * 2));
    setLastSize(null);
    trackEvent('image_upload', 'image-cropper');
  };

  const handleFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const { img, objectUrl } = await loadImageFromFile(file);
    if (prevUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevUrl.current);
    prevUrl.current = objectUrl;
    initImage(img, objectUrl, file.name);
  };

  const handleSample = async () => {
    const img = await loadImageFromUrl(SAMPLE_IMAGE);
    initImage(img, SAMPLE_IMAGE, 'coastal-terrace-sample.jpg');
  };

  const applyRatio = (nextRatio: number) => {
    setRatio(nextRatio);
    if (!origW || !origH || nextRatio === 0) return;
    let w = cropW;
    let h = Math.round(w / nextRatio);
    if (h > origH) {
      h = origH;
      w = Math.round(h * nextRatio);
    }
    if (w > origW) {
      w = origW;
      h = Math.round(w / nextRatio);
    }
    const x = Math.max(0, Math.min(origW - w, Math.round((origW - w) / 2)));
    const y = Math.max(0, Math.min(origH - h, Math.round((origH - h) / 2)));
    setCropX(x);
    setCropY(y);
    setCropW(Math.max(1, w));
    setCropH(Math.max(1, h));
  };

  const clampAndSet = (next: { x?: number; y?: number; w?: number; h?: number }) => {
    if (!origW || !origH) return;
    let w = Math.max(1, Math.min(origW, Math.round(next.w ?? cropW)));
    let h = Math.max(1, Math.min(origH, Math.round(next.h ?? cropH)));
    if (ratio > 0 && next.w !== undefined) {
      h = Math.max(1, Math.min(origH, Math.round(w / ratio)));
      w = Math.round(h * ratio);
    } else if (ratio > 0 && next.h !== undefined) {
      w = Math.max(1, Math.min(origW, Math.round(h * ratio)));
      h = Math.round(w / ratio);
    }
    const x = Math.max(0, Math.min(origW - w, Math.round(next.x ?? cropX)));
    const y = Math.max(0, Math.min(origH - h, Math.round(next.y ?? cropY)));
    setCropX(x);
    setCropY(y);
    setCropW(w);
    setCropH(h);
  };

  const handleDownload = async () => {
    if (!sourceImg) return;
    setExporting(true);
    try {
      const res = await processImageCanvas(sourceImg, {
        width: cropW,
        height: cropH,
        format,
        quality,
        crop: { x: cropX, y: cropY, width: cropW, height: cropH },
        backgroundColor: format === 'image/jpeg' ? '#ffffff' : undefined,
      });
      setLastSize(res.size);
      triggerBlobDownload(res.blob, buildOutputFilename(fileName, `crop-${cropW}x${cropH}`, format));
      URL.revokeObjectURL(res.url);
      trackEvent('resize_complete', 'image-cropper');
      trackEvent('download_click', 'image-cropper');
    } finally {
      setExporting(false);
    }
  };

  const leftPct = origW ? (cropX / origW) * 100 : 0;
  const topPct = origH ? (cropY / origH) * 100 : 0;
  const widthPct = origW ? (cropW / origW) * 100 : 100;
  const heightPct = origH ? (cropH / origH) * 100 : 100;

  return (
    <ToolPageShell
      toolId="image-cropper"
      title="Image Cropper"
      subtitle="Crop photographs with exact pixel coordinates and popular aspect ratio locks—1:1 square, 16:9 thumbnail, 9:16 story, or custom freeform frames."
      path="/image-cropper"
      metaTitle="Image Cropper – Crop Photos to Exact Ratios | PixelScale"
      metaDescription="Crop JPG, PNG, and WEBP images to exact pixel dimensions or aspect ratio presets privately in your browser."
    >
      {!sourceImg ? (
        <DropZone onFiles={handleFiles} onUseSample={handleSample} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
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

            <div className="relative rounded-xl border border-slate-200 bg-slate-900 overflow-hidden select-none">
              <div className="relative mx-auto w-fit max-w-full">
                <img
                  src={sourceUrl}
                  alt="Crop source preview"
                  className="block max-h-[520px] w-auto max-w-full object-contain opacity-45"
                />
                <div
                  className="absolute border-2 border-white shadow-[0_0_0_9999px_rgba(15,23,42,0.55)] overflow-hidden"
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    width: `${widthPct}%`,
                    height: `${heightPct}%`,
                  }}
                >
                  <img
                    src={sourceUrl}
                    alt="Active crop region"
                    className="max-w-none pointer-events-none"
                    style={{
                      width: `${(100 / Math.max(widthPct, 0.1)) * 100}%`,
                      height: `${(100 / Math.max(heightPct, 0.1)) * 100}%`,
                      marginLeft: `${-(leftPct / Math.max(widthPct, 0.1)) * 100}%`,
                      marginTop: `${-(topPct / Math.max(heightPct, 0.1)) * 100}%`,
                    }}
                  />
                  {/* Rule of thirds hairlines */}
                  <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
                    {Array.from({ length: 9 }).map((_, idx) => (
                      <div key={idx} className="border border-white/25" />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-600 font-mono tabular-nums">
              <span>Original: {origW} × {origH} px</span>
              <span>Crop: {cropW} × {cropH} px at ({cropX}, {cropY})</span>
              {lastSize !== null && <span>Last export: {formatBytes(lastSize)}</span>}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-900">Aspect Ratio</p>
              <div className="grid grid-cols-3 gap-1.5">
                {RATIOS.map((r) => (
                  <button
                    key={r.label}
                    type="button"
                    onClick={() => applyRatio(r.value)}
                    className={`py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      ratio === r.value
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="crop-w" className="block text-xs text-slate-600 mb-1">Crop Width (px)</label>
                <input
                  id="crop-w"
                  type="number"
                  min={1}
                  max={origW}
                  value={cropW}
                  onChange={(e) => clampAndSet({ w: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="crop-h" className="block text-xs text-slate-600 mb-1">Crop Height (px)</label>
                <input
                  id="crop-h"
                  type="number"
                  min={1}
                  max={origH}
                  value={cropH}
                  onChange={(e) => clampAndSet({ h: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs text-slate-600 mb-1">
                  <label htmlFor="crop-x">Horizontal Offset (X)</label>
                  <span className="font-mono tabular-nums">{cropX} px</span>
                </div>
                <input
                  id="crop-x"
                  type="range"
                  min={0}
                  max={Math.max(0, origW - cropW)}
                  value={cropX}
                  onChange={(e) => clampAndSet({ x: Number(e.target.value) })}
                  className="w-full accent-blue-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate-600 mb-1">
                  <label htmlFor="crop-y">Vertical Offset (Y)</label>
                  <span className="font-mono tabular-nums">{cropY} px</span>
                </div>
                <input
                  id="crop-y"
                  type="range"
                  min={0}
                  max={Math.max(0, origH - cropH)}
                  value={cropY}
                  onChange={(e) => clampAndSet({ y: Number(e.target.value) })}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <p className="text-sm font-semibold text-slate-900">Export Format</p>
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
                <label htmlFor="crop-q">Quality</label>
                <span className="font-mono tabular-nums">{format === 'image/png' ? 'Lossless' : `${quality}%`}</span>
              </div>
              <input
                id="crop-q"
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
              disabled={exporting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {exporting ? 'Cropping...' : 'Download Cropped Image'}
            </button>
          </div>
        </div>
      )}
    </ToolPageShell>
  );
}
