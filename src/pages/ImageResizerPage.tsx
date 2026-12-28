import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Lock, RefreshCw, Unlock } from 'lucide-react';
import { ToolPageShell } from '../components/ToolPageShell';
import { DropZone } from '../components/DropZone';
import { CompareSlider } from '../components/CompareSlider';
import { RESIZE_PRESETS, SAMPLE_IMAGE } from '../lib/defaults';
import {
  buildOutputFilename,
  formatBytes,
  loadImageFromFile,
  loadImageFromUrl,
  mimeToExtension,
  processImageCanvas,
  triggerBlobDownload,
  type OutputMime,
  type ProcessedImageResult,
} from '../lib/imageProcessor';
import { trackEvent } from '../lib/analytics';

interface ImageResizerPageProps {
  toolId?: string;
  title?: string;
  subtitle?: string;
  path?: string;
  metaTitle?: string;
  metaDescription?: string;
  defaultFormat?: OutputMime;
  defaultQuality?: number;
  lockToCompress?: boolean;
  lockFormat?: OutputMime;
}

export function ImageResizerPage({
  toolId = 'image-resizer',
  title = 'Image Resizer',
  subtitle = 'Resize images by custom dimensions, percentage, or social media presets with real-time compression preview and instant download.',
  path = '/image-resizer',
  metaTitle = 'Image Resizer – Resize JPG, PNG & WEBP Online | PixelScale',
  metaDescription = 'Resize images by custom width and height, percentage, or social presets directly in your browser.',
  defaultFormat = 'image/webp',
  defaultQuality = 82,
  lockToCompress = false,
  lockFormat,
}: ImageResizerPageProps) {
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [origSize, setOrigSize] = useState(0);
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);

  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(800);
  const [percent, setPercent] = useState(100);
  const [lockRatio, setLockRatio] = useState(true);
  const [presetId, setPresetId] = useState('custom');
  const [fitMode, setFitMode] = useState<'stretch' | 'contain' | 'cover'>('cover');
  const [format, setFormat] = useState<OutputMime>(lockFormat || defaultFormat);
  const [quality, setQuality] = useState(defaultQuality);
  const [bgColor, setBgColor] = useState('#ffffff');

  const [result, setResult] = useState<ProcessedImageResult | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState<'compare' | 'preview'>('compare');

  const prevResultUrl = useRef('');
  const prevSourceUrl = useRef('');

  useEffect(() => {
    if (lockFormat) setFormat(lockFormat);
    else setFormat(defaultFormat);
    setQuality(defaultQuality);
  }, [lockFormat, defaultFormat, defaultQuality, toolId]);

  useEffect(() => {
    return () => {
      if (prevSourceUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevSourceUrl.current);
      if (prevResultUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevResultUrl.current);
    };
  }, []);

  const handleFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError('');
    try {
      const { img, objectUrl } = await loadImageFromFile(file);
      if (prevSourceUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevSourceUrl.current);
      prevSourceUrl.current = objectUrl;
      setSourceImg(img);
      setSourceUrl(objectUrl);
      setFileName(file.name);
      setOrigSize(file.size);
      setOrigW(img.naturalWidth);
      setOrigH(img.naturalHeight);
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      setPercent(100);
      setPresetId('custom');
      trackEvent('image_upload', toolId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load image.');
    }
  };

  const handleUseSample = async () => {
    setError('');
    try {
      const resp = await fetch(SAMPLE_IMAGE);
      const blob = await resp.blob();
      const img = await loadImageFromUrl(SAMPLE_IMAGE);
      setSourceImg(img);
      setSourceUrl(SAMPLE_IMAGE);
      setFileName('coastal-terrace-sample.jpg');
      setOrigSize(blob.size);
      setOrigW(img.naturalWidth);
      setOrigH(img.naturalHeight);
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      setPercent(100);
      setPresetId('custom');
      trackEvent('image_upload', toolId);
    } catch {
      setError('Could not load sample photograph.');
    }
  };

  // Recompute optimized output whenever parameters change (debounced slightly for smooth slider drag)
  useEffect(() => {
    if (!sourceImg || width < 1 || height < 1) return;
    let active = true;
    setProcessing(true);
    const timer = window.setTimeout(async () => {
      try {
        const processed = await processImageCanvas(sourceImg, {
          width,
          height,
          format,
          quality,
          backgroundColor: format === 'image/jpeg' ? bgColor : undefined,
          fitMode: presetId !== 'custom' ? fitMode : 'stretch',
        });
        if (!active) {
          URL.revokeObjectURL(processed.url);
          return;
        }
        if (prevResultUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevResultUrl.current);
        prevResultUrl.current = processed.url;
        setResult(processed);
        setError('');
        trackEvent('resize_complete', toolId);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to process image.');
      } finally {
        if (active) setProcessing(false);
      }
    }, 120);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [sourceImg, width, height, format, quality, bgColor, fitMode, presetId, toolId]);

  const handleWidthChange = (nextW: number) => {
    const safeW = Math.max(1, Math.min(8192, Math.round(nextW || 1)));
    setPresetId('custom');
    setWidth(safeW);
    if (lockRatio && origW > 0) {
      const nextH = Math.max(1, Math.round((safeW / origW) * origH));
      setHeight(nextH);
      setPercent(Math.round((safeW / origW) * 100));
    }
  };

  const handleHeightChange = (nextH: number) => {
    const safeH = Math.max(1, Math.min(8192, Math.round(nextH || 1)));
    setPresetId('custom');
    setHeight(safeH);
    if (lockRatio && origH > 0) {
      const nextW = Math.max(1, Math.round((safeH / origH) * origW));
      setWidth(nextW);
      setPercent(Math.round((nextW / origW) * 100));
    }
  };

  const handlePercentChange = (nextPct: number) => {
    const safePct = Math.max(5, Math.min(200, Math.round(nextPct)));
    setPercent(safePct);
    setPresetId('custom');
    if (origW > 0 && origH > 0) {
      setWidth(Math.max(1, Math.round((origW * safePct) / 100)));
      setHeight(Math.max(1, Math.round((origH * safePct) / 100)));
    }
  };

  const handlePresetSelect = (id: string) => {
    setPresetId(id);
    const preset = RESIZE_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    if (id === 'custom') {
      if (origW > 0 && origH > 0) {
        setWidth(origW);
        setHeight(origH);
        setPercent(100);
      }
      return;
    }
    setWidth(preset.width);
    setHeight(preset.height);
    if (origW > 0) setPercent(Math.round((preset.width / origW) * 100));
  };

  const handleDownload = () => {
    if (!result) return;
    const outName = buildOutputFilename(fileName, `${result.width}x${result.height}`, result.format);
    triggerBlobDownload(result.blob, outName);
    trackEvent('download_click', toolId);
  };

  const handleReset = () => {
    if (prevSourceUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevSourceUrl.current);
    if (prevResultUrl.current.startsWith('blob:')) URL.revokeObjectURL(prevResultUrl.current);
    prevSourceUrl.current = '';
    prevResultUrl.current = '';
    setSourceImg(null);
    setSourceUrl('');
    setResult(null);
    setFileName('');
    setOrigSize(0);
    setOrigW(0);
    setOrigH(0);
    setError('');
  };

  const savedPercent =
    origSize > 0 && result ? Math.round(((origSize - result.size) / origSize) * 100) : 0;

  return (
    <ToolPageShell
      toolId={toolId}
      title={title}
      subtitle={subtitle}
      path={path}
      metaTitle={metaTitle}
      metaDescription={metaDescription}
      guidePoints={[
        {
          heading: 'Resize before compressing',
          body: 'Lowering oversized camera dimensions (such as 4000px to 1200px) reduces byte weight far faster than aggressive encoder settings.',
        },
        {
          heading: 'Pick WEBP for modern speed',
          body: 'WEBP delivers roughly 25–35% smaller files than JPG at matching perceived sharpness, supporting both photos and transparent artwork.',
        },
        {
          heading: 'Batch dozens in one step',
          body: 'Have a full folder of product photos? Switch to the Bulk Image Resizer to resize everything at once and download a single ZIP file.',
        },
      ]}
    >
      {!sourceImg ? (
        <div className="space-y-4">
          <DropZone onFiles={handleFiles} onUseSample={handleUseSample} />
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>Processing happens locally via HTML5 Canvas—zero uploads.</span>
            <Link to="/bulk-resizer" className="text-blue-600 hover:underline font-medium">
              Need to resize multiple images? Open Bulk Resizer
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Preview Column */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setViewMode('compare')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    viewMode === 'compare' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Before / After
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('preview')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    viewMode === 'preview' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Output Preview
                </button>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Upload Another
              </button>
            </div>

            {viewMode === 'compare' && result ? (
              <CompareSlider
                originalUrl={sourceUrl}
                processedUrl={result.url}
                originalLabel={`Original · ${formatBytes(origSize)}`}
                processedLabel={`${mimeToExtension(result.format).toUpperCase()} · ${formatBytes(result.size)}`}
              />
            ) : (
              <div className="w-full aspect-[4/3] sm:aspect-[16/10] rounded-xl border border-slate-200 checker-bg flex items-center justify-center overflow-hidden">
                <img
                  src={result?.url || sourceUrl}
                  alt="Optimized output preview"
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            )}

            {/* Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <p className="text-xs text-slate-500">Original size</p>
                <p className="font-mono text-sm font-medium text-slate-900 tabular-nums mt-0.5">
                  {formatBytes(origSize)}
                </p>
                <p className="font-mono text-xs text-slate-500 tabular-nums">
                  {origW} × {origH}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Final size</p>
                <p className="font-mono text-sm font-medium text-slate-900 tabular-nums mt-0.5">
                  {result ? formatBytes(result.size) : '—'}
                </p>
                <p className="font-mono text-xs text-slate-500 tabular-nums">
                  {result ? `${result.width} × ${result.height}` : `${width} × ${height}`}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Difference</p>
                <p
                  className={`font-mono text-sm font-medium tabular-nums mt-0.5 ${
                    savedPercent > 0 ? 'text-emerald-700' : savedPercent < 0 ? 'text-amber-700' : 'text-slate-900'
                  }`}
                >
                  {result ? (savedPercent >= 0 ? `-${savedPercent}% smaller` : `+${Math.abs(savedPercent)}% larger`) : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Output format</p>
                <p className="font-mono text-sm font-medium text-slate-900 uppercase mt-0.5">
                  {mimeToExtension(format)}
                </p>
                <p className="text-xs text-slate-500">
                  {processing ? 'Updating...' : 'Ready'}
                </p>
              </div>
            </div>
          </div>

          {/* Controls Column */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-6">
            {!lockToCompress && (
              <>
                <div className="space-y-2.5">
                  <label htmlFor="preset-select" className="block text-sm font-semibold text-slate-900">
                    Dimension Preset
                  </label>
                  <select
                    id="preset-select"
                    value={presetId}
                    onChange={(e) => handlePresetSelect(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {RESIZE_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label} {p.id !== 'custom' ? `(${p.width} × ${p.height})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {presetId !== 'custom' && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-slate-700">Preset fit mode</p>
                    <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                      {(['cover', 'contain', 'stretch'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setFitMode(mode)}
                          className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                            fitMode === mode ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">Custom Size (px)</span>
                    <button
                      type="button"
                      onClick={() => setLockRatio((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                        lockRatio
                          ? 'border-blue-200 bg-blue-50 text-blue-700'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {lockRatio ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      {lockRatio ? 'Ratio locked' : 'Free ratio'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="resize-width" className="block text-xs text-slate-600 mb-1">
                        Width
                      </label>
                      <input
                        id="resize-width"
                        type="number"
                        min={1}
                        max={8192}
                        value={width}
                        onChange={(e) => handleWidthChange(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="resize-height" className="block text-xs text-slate-600 mb-1">
                        Height
                      </label>
                      <input
                        id="resize-height"
                        type="number"
                        min={1}
                        max={8192}
                        value={height}
                        onChange={(e) => handleHeightChange(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <label htmlFor="resize-percent" className="font-semibold text-slate-900">
                      Resize by percentage
                    </label>
                    <span className="font-mono text-xs text-slate-700 tabular-nums">{percent}%</span>
                  </div>
                  <input
                    id="resize-percent"
                    type="range"
                    min={5}
                    max={200}
                    value={percent}
                    onChange={(e) => handlePercentChange(Number(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums">
                    <span>5%</span>
                    <span>50%</span>
                    <span>100%</span>
                    <span>200%</span>
                  </div>
                </div>
              </>
            )}

            {/* Format selector */}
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
                    disabled={Boolean(lockFormat && lockFormat !== item.mime)}
                    onClick={() => setFormat(item.mime)}
                    className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      format === item.mime ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {format === 'image/jpeg' && (
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="bg-fill" className="text-xs text-slate-600">
                  Background fill (replaces transparency)
                </label>
                <input
                  id="bg-fill"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-9 h-7 rounded border border-slate-300 cursor-pointer"
                />
              </div>
            )}

            {/* Quality Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="quality-slider" className="font-semibold text-slate-900">
                  Compression Quality
                </label>
                <span className="font-mono text-xs text-slate-700 tabular-nums">
                  {format === 'image/png' ? 'Lossless' : `${quality}%`}
                </span>
              </div>
              <input
                id="quality-slider"
                type="range"
                min={10}
                max={100}
                disabled={format === 'image/png'}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer disabled:opacity-40"
              />
              {format === 'image/png' && (
                <p className="text-xs text-slate-500">
                  PNG is lossless. Lower dimensions or switch to WEBP/JPG for smaller byte sizes.
                </p>
              )}
            </div>

            {error && (
              <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handleDownload}
              disabled={!result || processing}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {processing ? 'Processing...' : `Download ${mimeToExtension(format).toUpperCase()}`}
            </button>
          </div>
        </div>
      )}
    </ToolPageShell>
  );
}
