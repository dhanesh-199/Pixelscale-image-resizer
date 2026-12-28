import { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { Archive, Download, Trash2, UploadCloud } from 'lucide-react';
import { ToolPageShell } from '../components/ToolPageShell';
import { DropZone } from '../components/DropZone';
import { RESIZE_PRESETS } from '../lib/defaults';
import {
  buildOutputFilename,
  formatBytes,
  loadImageFromFile,
  mimeToExtension,
  processImageCanvas,
  triggerBlobDownload,
  type OutputMime,
} from '../lib/imageProcessor';
import { trackEvent } from '../lib/analytics';

interface QueueItem {
  id: string;
  file: File;
  img: HTMLImageElement;
  previewUrl: string;
  origW: number;
  origH: number;
  origSize: number;
  outBlob?: Blob;
  outSize?: number;
  outW?: number;
  outH?: number;
  status: 'queued' | 'done' | 'error';
}

export function BulkResizerPage() {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [mode, setMode] = useState<'width' | 'percent' | 'preset'>('width');
  const [targetWidth, setTargetWidth] = useState(1200);
  const [targetPercent, setTargetPercent] = useState(75);
  const [presetId, setPresetId] = useState('ig-post');
  const [format, setFormat] = useState<OutputMime>('image/webp');
  const [quality, setQuality] = useState(82);
  const [processing, setProcessing] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      items.forEach((it) => {
        if (it.previewUrl.startsWith('blob:')) URL.revokeObjectURL(it.previewUrl);
      });
    };
  }, [items]);

  const handleFiles = async (files: File[]) => {
    setError('');
    const added: QueueItem[] = [];
    for (const file of files) {
      try {
        const { img, objectUrl } = await loadImageFromFile(file);
        added.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          file,
          img,
          previewUrl: objectUrl,
          origW: img.naturalWidth,
          origH: img.naturalHeight,
          origSize: file.size,
          status: 'queued',
        });
      } catch {
        setError('One or more files could not be decoded and were skipped.');
      }
    }
    if (added.length > 0) {
      setItems((prev) => [...prev, ...added]);
      trackEvent('image_upload', 'bulk-resizer');
    }
  };

  const handleProcessAll = async () => {
    if (items.length === 0) return;
    setProcessing(true);
    setError('');
    const preset = RESIZE_PRESETS.find((p) => p.id === presetId);
    const updated: QueueItem[] = [];
    for (const item of items) {
      try {
        let w = item.origW;
        let h = item.origH;
        let fit: 'stretch' | 'cover' = 'stretch';
        if (mode === 'width') {
          const safeW = Math.max(1, Math.min(8192, targetWidth));
          w = safeW;
          h = Math.max(1, Math.round((safeW / item.origW) * item.origH));
        } else if (mode === 'percent') {
          const pct = Math.max(5, Math.min(200, targetPercent)) / 100;
          w = Math.max(1, Math.round(item.origW * pct));
          h = Math.max(1, Math.round(item.origH * pct));
        } else if (preset && preset.id !== 'custom') {
          w = preset.width;
          h = preset.height;
          fit = 'cover';
        }
        const res = await processImageCanvas(item.img, {
          width: w,
          height: h,
          format,
          quality,
          fitMode: fit,
          backgroundColor: format === 'image/jpeg' ? '#ffffff' : undefined,
        });
        URL.revokeObjectURL(res.url);
        updated.push({
          ...item,
          outBlob: res.blob,
          outSize: res.size,
          outW: res.width,
          outH: res.height,
          status: 'done',
        });
      } catch {
        updated.push({ ...item, status: 'error' });
      }
    }
    setItems(updated);
    setProcessing(false);
    trackEvent('resize_complete', 'bulk-resizer');
  };

  const handleDownloadZip = async () => {
    const done = items.filter((i) => i.outBlob);
    if (done.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      for (const item of done) {
        if (!item.outBlob) continue;
        const name = buildOutputFilename(
          item.file.name,
          `${item.outW || item.origW}x${item.outH || item.origH}`,
          format
        );
        zip.file(name, item.outBlob);
      }
      const archive = await zip.generateAsync({ type: 'blob' });
      triggerBlobDownload(archive, `pixelscale-batch-${done.length}-images.zip`);
      trackEvent('download_click', 'bulk-resizer');
    } catch {
      setError('Failed to create ZIP archive. You can still download images individually.');
    } finally {
      setZipping(false);
    }
  };

  const handleRemove = (id: string) => {
    setItems((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target?.previewUrl.startsWith('blob:')) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleClear = () => {
    items.forEach((it) => {
      if (it.previewUrl.startsWith('blob:')) URL.revokeObjectURL(it.previewUrl);
    });
    setItems([]);
  };

  const totalOrig = items.reduce((acc, i) => acc + i.origSize, 0);
  const doneItems = items.filter((i) => i.status === 'done' && i.outSize !== undefined);
  const totalOut = doneItems.reduce((acc, i) => acc + (i.outSize || 0), 0);

  return (
    <ToolPageShell
      toolId="bulk-resizer"
      title="Bulk Image Resizer"
      subtitle="Upload multiple JPG, PNG, WEBP, or GIF files, apply one resizing rule across the entire batch, and download everything as a clean ZIP archive."
      path="/bulk-resizer"
      metaTitle="Bulk Image Resizer – Batch Resize & Download ZIP | PixelScale"
      metaDescription="Batch resize, compress, and convert multiple images simultaneously inside your browser with ZIP export."
      guidePoints={[
        {
          heading: 'Consistent storefront catalogs',
          body: 'Use the max-width or preset mode so every product thumbnail shares uniform proportions and lightweight byte size.',
        },
        {
          heading: 'Zero upload wait time',
          body: 'Files never leave your computer, making batch resizing fast even on slow connections or large client folders.',
        },
        {
          heading: 'One-click ZIP archive',
          body: 'Once processed, bundle all resized files together cleanly or download individual images straight from the table.',
        },
      ]}
    >
      <div className="space-y-6">
        <DropZone
          multiple
          onFiles={handleFiles}
          label="Drop multiple images here to start a batch"
          hint="Queue dozens of JPG, JPEG, PNG, WEBP, or GIF images. Processed sequentially in your browser."
        />

        {items.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Controls */}
            <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-900">Sizing Mode</p>
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                  {(
                    [
                      { id: 'width', label: 'Width' },
                      { id: 'percent', label: 'Percent' },
                      { id: 'preset', label: 'Preset' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id)}
                      className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        mode === m.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {mode === 'width' && (
                <div>
                  <label htmlFor="bulk-width" className="block text-xs text-slate-600 mb-1">
                    Target width (height scales proportionally)
                  </label>
                  <input
                    id="bulk-width"
                    type="number"
                    min={16}
                    max={8192}
                    value={targetWidth}
                    onChange={(e) => setTargetWidth(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums"
                  />
                </div>
              )}

              {mode === 'percent' && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-700">
                    <label htmlFor="bulk-pct">Scale percentage</label>
                    <span className="font-mono tabular-nums">{targetPercent}%</span>
                  </div>
                  <input
                    id="bulk-pct"
                    type="range"
                    min={10}
                    max={200}
                    value={targetPercent}
                    onChange={(e) => setTargetPercent(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
              )}

              {mode === 'preset' && (
                <div>
                  <label htmlFor="bulk-preset" className="block text-xs text-slate-600 mb-1">
                    Social preset (cover-cropped)
                  </label>
                  <select
                    id="bulk-preset"
                    value={presetId}
                    onChange={(e) => setPresetId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {RESIZE_PRESETS.filter((p) => p.id !== 'custom').map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label} ({p.width} × {p.height})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-900">Output Format</p>
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                  {(
                    [
                      { mime: 'image/jpeg', label: 'JPG' },
                      { mime: 'image/png', label: 'PNG' },
                      { mime: 'image/webp', label: 'WEBP' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.mime}
                      type="button"
                      onClick={() => setFormat(f.mime)}
                      className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        format === f.mime ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-slate-700">
                  <label htmlFor="bulk-quality">Quality</label>
                  <span className="font-mono tabular-nums">{format === 'image/png' ? 'Lossless' : `${quality}%`}</span>
                </div>
                <input
                  id="bulk-quality"
                  type="range"
                  min={15}
                  max={100}
                  disabled={format === 'image/png'}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-blue-600 disabled:opacity-40"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleProcessAll}
                  disabled={processing}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                >
                  <UploadCloud className="w-4 h-4" />
                  {processing ? 'Processing batch...' : `Process ${items.length} Image${items.length === 1 ? '' : 's'}`}
                </button>

                {doneItems.length > 0 && (
                  <button
                    type="button"
                    onClick={handleDownloadZip}
                    disabled={zipping}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm font-medium hover:bg-slate-50 cursor-pointer"
                  >
                    <Archive className="w-4 h-4" />
                    {zipping ? 'Building ZIP...' : `Download All ZIP (${doneItems.length})`}
                  </button>
                )}
              </div>
            </div>

            {/* Queue Table */}
            <div className="lg:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-slate-600">
                  <span className="font-semibold text-slate-900 tabular-nums">{items.length}</span> queued · Total input{' '}
                  <span className="font-mono tabular-nums">{formatBytes(totalOrig)}</span>
                  {doneItems.length > 0 && (
                    <>
                      {' '}· Output <span className="font-mono tabular-nums text-emerald-700">{formatBytes(totalOut)}</span>
                    </>
                  )}
                </p>
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs font-medium text-slate-600 hover:text-red-600 cursor-pointer"
                >
                  Clear queue
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="py-3 px-4 font-medium">File</th>
                      <th className="py-3 px-3 font-medium">Original</th>
                      <th className="py-3 px-3 font-medium">Output</th>
                      <th className="py-3 px-4 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3 min-w-[180px]">
                            <img
                              src={item.previewUrl}
                              alt={item.file.name}
                              className="w-10 h-10 rounded-md object-cover border border-slate-200 shrink-0"
                            />
                            <span className="text-slate-900 font-medium truncate max-w-[180px]">
                              {item.file.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                          {item.origW}×{item.origH} · {formatBytes(item.origSize)}
                        </td>
                        <td className="py-3 px-3 font-mono text-xs tabular-nums whitespace-nowrap">
                          {item.status === 'done' && item.outSize !== undefined ? (
                            <span className="text-emerald-700">
                              {item.outW}×{item.outH} · {formatBytes(item.outSize)} ({mimeToExtension(format).toUpperCase()})
                            </span>
                          ) : item.status === 'error' ? (
                            <span className="text-red-600">Failed</span>
                          ) : (
                            <span className="text-slate-400">Ready</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            {item.outBlob && (
                              <button
                                type="button"
                                aria-label={`Download ${item.file.name}`}
                                onClick={() => {
                                  const name = buildOutputFilename(
                                    item.file.name,
                                    `${item.outW || item.origW}x${item.outH || item.origH}`,
                                    format
                                  );
                                  triggerBlobDownload(item.outBlob!, name);
                                  trackEvent('download_click', 'bulk-resizer');
                                }}
                                className="p-2 rounded-lg border border-slate-200 text-blue-600 hover:bg-blue-50 cursor-pointer"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label={`Remove ${item.file.name}`}
                              onClick={() => handleRemove(item.id)}
                              className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolPageShell>
  );
}
