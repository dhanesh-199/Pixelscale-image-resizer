import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ToolPageShell } from '../components/ToolPageShell';
import { computeGcd } from '../lib/imageProcessor';

const COMMON_RATIOS = [
  { label: '16:9', w: 1920, h: 1080, use: 'YouTube & Widescreen' },
  { label: '4:3', w: 1600, h: 1200, use: 'Classic Photo & Tablet' },
  { label: '1:1', w: 1080, h: 1080, use: 'Instagram Square' },
  { label: '9:16', w: 1080, h: 1920, use: 'Reels & Stories' },
  { label: '3:2', w: 1800, h: 1200, use: 'DSLR Print' },
  { label: '21:9', w: 2560, h: 1080, use: 'Ultrawide Banner' },
];

export function AspectRatioCalculatorPage() {
  const [origW, setOrigW] = useState(1920);
  const [origH, setOrigH] = useState(1080);
  const [targetW, setTargetW] = useState(1280);
  const [targetH, setTargetH] = useState(720);
  const [copied, setCopied] = useState(false);

  const safeW = Math.max(1, Math.round(origW || 1));
  const safeH = Math.max(1, Math.round(origH || 1));
  const gcd = computeGcd(safeW, safeH);
  const ratioW = safeW / gcd;
  const ratioH = safeH / gcd;
  const decimalRatio = (safeW / safeH).toFixed(3);
  const cssSnippet = `aspect-ratio: ${ratioW} / ${ratioH};`;

  const updateOrigW = (w: number) => {
    const val = Math.max(1, w || 1);
    setOrigW(val);
    setTargetH(Math.max(1, Math.round((targetW * safeH) / val)));
  };

  const updateOrigH = (h: number) => {
    const val = Math.max(1, h || 1);
    setOrigH(val);
    setTargetH(Math.max(1, Math.round((targetW * val) / safeW)));
  };

  const updateTargetW = (w: number) => {
    const val = Math.max(1, w || 1);
    setTargetW(val);
    setTargetH(Math.max(1, Math.round((val * safeH) / safeW)));
  };

  const updateTargetH = (h: number) => {
    const val = Math.max(1, h || 1);
    setTargetH(val);
    setTargetW(Math.max(1, Math.round((val * safeW) / safeH)));
  };

  const applyPreset = (w: number, h: number) => {
    setOrigW(w);
    setOrigH(h);
    setTargetW(w);
    setTargetH(h);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cssSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const orientation = safeW > safeH ? 'Landscape' : safeW < safeH ? 'Portrait' : 'Square';

  return (
    <ToolPageShell
      toolId="aspect-ratio-calculator"
      title="Image Aspect Ratio Calculator"
      subtitle="Calculate simplified aspect ratios, solve proportional resize dimensions, and copy ready-to-use CSS rules to prevent layout shifts."
      path="/aspect-ratio-calculator"
      metaTitle="Image Aspect Ratio Calculator – Dimensions & CSS | PixelScale"
      metaDescription="Compute exact image aspect ratios, proportional resize dimensions, and copy CSS aspect-ratio rules."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-slate-900">Original Dimensions</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="ar-ow" className="block text-xs text-slate-600 mb-1">Width (px)</label>
                <input
                  id="ar-ow"
                  type="number"
                  min={1}
                  value={origW}
                  onChange={(e) => updateOrigW(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="ar-oh" className="block text-xs text-slate-600 mb-1">Height (px)</label>
                <input
                  id="ar-oh"
                  type="number"
                  min={1}
                  value={origH}
                  onChange={(e) => updateOrigH(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-sm tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 rounded-xl bg-slate-50 border border-slate-200 p-4">
            <div>
              <p className="text-xs text-slate-500">Ratio</p>
              <p className="font-mono text-xl font-medium text-blue-600 tabular-nums mt-0.5">
                {ratioW}:{ratioH}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Decimal</p>
              <p className="font-mono text-xl font-medium text-slate-900 tabular-nums mt-0.5">
                {decimalRatio}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Orientation</p>
              <p className="text-lg font-semibold text-slate-900 mt-0.5">{orientation}</p>
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">Proportional Target Dimensions</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="ar-tw" className="block text-xs text-slate-600 mb-1">New Width (px)</label>
                <input
                  id="ar-tw"
                  type="number"
                  min={1}
                  value={targetW}
                  onChange={(e) => updateTargetW(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="ar-th" className="block text-xs text-slate-600 mb-1">New Height (px)</label>
                <input
                  id="ar-th"
                  type="number"
                  min={1}
                  value={targetH}
                  onChange={(e) => updateTargetH(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-sm tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-sm font-semibold text-slate-900">CSS Snippet</p>
            <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-900 text-slate-100 px-4 py-3 font-mono text-sm">
              <code>{cssSnippet}</code>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 flex items-center justify-center min-h-[260px]">
            <div
              className="rounded-lg border-2 border-blue-600 bg-blue-50 flex flex-col items-center justify-center text-center p-4 transition-all"
              style={{
                width: safeW >= safeH ? '100%' : 'auto',
                height: safeH > safeW ? '220px' : 'auto',
                maxWidth: '280px',
                maxHeight: '220px',
                aspectRatio: `${safeW} / ${safeH}`,
              }}
            >
              <span className="font-mono text-base font-medium text-blue-700 tabular-nums">
                {ratioW}:{ratioH}
              </span>
              <span className="font-mono text-xs text-blue-600/80 tabular-nums mt-0.5">
                {targetW} × {targetH}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Common Presets</h2>
            <div className="grid grid-cols-2 gap-2">
              {COMMON_RATIOS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p.w, p.h)}
                  className="text-left rounded-lg border border-slate-200 px-3 py-2.5 hover:border-blue-300 hover:bg-blue-50/40 transition-colors cursor-pointer"
                >
                  <p className="font-mono text-sm font-medium text-slate-900">{p.label}</p>
                  <p className="text-xs text-slate-500">{p.use}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ToolPageShell>
  );
}
