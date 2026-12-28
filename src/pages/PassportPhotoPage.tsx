import { useEffect, useRef, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { ToolPageShell } from '../components/ToolPageShell';
import { DropZone } from '../components/DropZone';
import { PASSPORT_PRESETS, SAMPLE_IMAGE } from '../lib/defaults';
import {
  buildOutputFilename,
  formatBytes,
  loadImageFromFile,
  loadImageFromUrl,
  triggerBlobDownload,
} from '../lib/imageProcessor';
import { trackEvent } from '../lib/analytics';

export function PassportPhotoPage() {
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState('');
  const [presetId, setPresetId] = useState<string>(PASSPORT_PRESETS[0].id);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [showGuide, setShowGuide] = useState(true);
  const [previewUrl, setPreviewUrl] = useState('');
  const [outSize, setOutSize] = useState(0);

  const prevSrcUrl = useRef('');
  const prevOutUrl = useRef('');

  const preset = PASSPORT_PRESETS.find((p) => p.id === presetId) || PASSPORT_PRESETS[0];

  useEffect(() => {
    return () => {
      if (prevSrcUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevSrcUrl.current);
      if (prevOutUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevOutUrl.current);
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
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    trackEvent('image_upload', 'passport-photo-resizer');
  };

  const handleSample = async () => {
    const img = await loadImageFromUrl(SAMPLE_IMAGE);
    setSourceImg(img);
    setFileName('portrait-sample.jpg');
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    trackEvent('image_upload', 'passport-photo-resizer');
  };

  useEffect(() => {
    if (!sourceImg) return;
    const canvas = document.createElement('canvas');
    canvas.width = preset.width;
    canvas.height = preset.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const coverScale = Math.max(canvas.width / sourceImg.naturalWidth, canvas.height / sourceImg.naturalHeight);
    const drawW = sourceImg.naturalWidth * coverScale * zoom;
    const drawH = sourceImg.naturalHeight * coverScale * zoom;
    const dx = (canvas.width - drawW) / 2 + (offsetX / 100) * canvas.width;
    const dy = (canvas.height - drawH) / 2 + (offsetY / 100) * canvas.height;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(sourceImg, dx, dy, drawW, drawH);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        if (prevOutUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevOutUrl.current);
        prevOutUrl.current = url;
        setPreviewUrl(url);
        setOutSize(blob.size);
      },
      'image/jpeg',
      0.95
    );
  }, [sourceImg, preset.width, preset.height, zoom, offsetX, offsetY, bgColor]);

  const handleDownload = async () => {
    if (!previewUrl) return;
    const resp = await fetch(previewUrl);
    const blob = await resp.blob();
    triggerBlobDownload(blob, buildOutputFilename(fileName, `passport-${preset.id}`, 'image/jpeg'));
    trackEvent('resize_complete', 'passport-photo-resizer');
    trackEvent('download_click', 'passport-photo-resizer');
  };

  return (
    <ToolPageShell
      toolId="passport-photo-resizer"
      title="Passport Photo Resizer"
      subtitle="Format portrait photos to standard 300 DPI digital dimensions for US, India, UK, EU, Canada, Australia, and Japan passport or visa applications."
      path="/passport-photo-resizer"
      metaTitle="Passport Photo Resizer – Official Visa Dimensions | PixelScale"
      metaDescription="Create properly sized passport and visa photos locally in your browser with head-alignment guides."
      guidePoints={[
        {
          heading: 'Neutral backdrop & even light',
          body: 'Use a plain white or light off-white wall with natural daylight facing you to avoid harsh shadows behind the ears.',
        },
        {
          heading: 'Center the head inside the oval',
          body: 'Keep your eyes near the upper horizontal guide line and leave modest headroom above the hair.',
        },
        {
          heading: 'Verify official requirements',
          body: 'Preset dimensions match standard digital specifications; always confirm specific country rules before submitting an application.',
        },
      ]}
    >
      {!sourceImg ? (
        <DropZone
          onFiles={handleFiles}
          onUseSample={handleSample}
          label="Upload a clear front-facing portrait photo"
          hint="Processed locally on your device—ID photos are never uploaded to any server."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 flex flex-col items-center space-y-4">
            <div className="relative rounded-xl border border-slate-200 bg-slate-100 p-6 flex items-center justify-center w-full">
              <div
                className="relative overflow-hidden border border-slate-300 shadow-sm bg-white"
                style={{
                  width: 'min(100%, 340px)',
                  aspectRatio: `${preset.width} / ${preset.height}`,
                }}
              >
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Passport photo preview"
                    className="w-full h-full object-cover"
                  />
                )}
                {showGuide && (
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                  >
                    <ellipse
                      cx="50"
                      cy="45"
                      rx="24"
                      ry="30"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="0.8"
                      strokeDasharray="2 2"
                    />
                    <line x1="0" y1="42" x2="100" y2="42" stroke="#2563EB" strokeWidth="0.5" strokeDasharray="1.5 1.5" />
                  </svg>
                )}
              </div>
            </div>
            <p className="font-mono text-xs text-slate-600 tabular-nums">
              {preset.width} × {preset.height} px · {preset.physical} · {preset.dpi} DPI · {formatBytes(outSize)}
            </p>
          </div>

          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Document Standard</h2>
              <button
                type="button"
                onClick={() => setSourceImg(null)}
                className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Change Photo
              </button>
            </div>

            <select
              value={presetId}
              onChange={(e) => setPresetId(e.target.value)}
              aria-label="Passport country preset"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
            >
              {PASSPORT_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} — {p.width}×{p.height} px
                </option>
              ))}
            </select>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs text-slate-700 mb-1">
                  <label htmlFor="pp-zoom">Zoom</label>
                  <span className="font-mono tabular-nums">{Math.round(zoom * 100)}%</span>
                </div>
                <input
                  id="pp-zoom"
                  type="range"
                  min={1}
                  max={2.5}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-700 mb-1">
                  <label htmlFor="pp-x">Horizontal Position</label>
                  <span className="font-mono tabular-nums">{offsetX}%</span>
                </div>
                <input
                  id="pp-x"
                  type="range"
                  min={-40}
                  max={40}
                  value={offsetX}
                  onChange={(e) => setOffsetX(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-700 mb-1">
                  <label htmlFor="pp-y">Vertical Position</label>
                  <span className="font-mono tabular-nums">{offsetY}%</span>
                </div>
                <input
                  id="pp-y"
                  type="range"
                  min={-40}
                  max={40}
                  value={offsetY}
                  onChange={(e) => setOffsetY(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showGuide}
                  onChange={(e) => setShowGuide(e.target.checked)}
                  className="accent-blue-600"
                />
                Show head-alignment guide
              </label>

              <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                Canvas fill
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-8 h-6 rounded border border-slate-300 cursor-pointer"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download Passport Photo (JPG)
            </button>
          </div>
        </div>
      )}
    </ToolPageShell>
  );
}
