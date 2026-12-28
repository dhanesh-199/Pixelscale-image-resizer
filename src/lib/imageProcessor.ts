export type OutputMime = 'image/jpeg' | 'image/png' | 'image/webp';

export interface ProcessOptions {
  width: number;
  height: number;
  format: OutputMime;
  quality: number; // 1 to 100
  backgroundColor?: string;
  fitMode?: 'stretch' | 'contain' | 'cover';
  rotationDeg?: number;
  flipX?: boolean;
  flipY?: boolean;
  crop?: { x: number; y: number; width: number; height: number };
}

export interface ProcessedImageResult {
  blob: Blob;
  url: string;
  width: number;
  height: number;
  size: number;
  format: OutputMime;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb < 10 ? 1 : 0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function mimeToExtension(mime: OutputMime): string {
  if (mime === 'image/png') return 'png';
  if (mime === 'image/webp') return 'webp';
  return 'jpg';
}

export function buildOutputFilename(originalName: string, suffix: string, mime: OutputMime): string {
  const base = originalName.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 60) || 'image';
  return `${base}-${suffix}.${mimeToExtension(mime)}`;
}

export function isSupportedImageFile(file: File): boolean {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  if (allowed.includes(file.type.toLowerCase())) return true;
  return /\.(jpe?g|png|webp|gif)$/i.test(file.name);
}

export function loadImageFromFile(file: File): Promise<{ img: HTMLImageElement; objectUrl: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, objectUrl });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode this image file. Please try another JPG, PNG, WEBP, or GIF image.'));
    };
    img.src = objectUrl;
  });
}

export function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load sample image.'));
    img.src = url;
  });
}

export async function processImageCanvas(
  img: HTMLImageElement,
  options: ProcessOptions
): Promise<ProcessedImageResult> {
  const targetW = Math.max(1, Math.min(8192, Math.round(options.width)));
  const targetH = Math.max(1, Math.min(8192, Math.round(options.height)));
  const rotation = ((options.rotationDeg || 0) % 360 + 360) % 360;
  const isRightAngleSwap = rotation === 90 || rotation === 270;

  const cropX = options.crop ? Math.max(0, Math.round(options.crop.x)) : 0;
  const cropY = options.crop ? Math.max(0, Math.round(options.crop.y)) : 0;
  const cropW = options.crop ? Math.max(1, Math.round(options.crop.width)) : img.naturalWidth;
  const cropH = options.crop ? Math.max(1, Math.round(options.crop.height)) : img.naturalHeight;

  const canvas = document.createElement('canvas');
  canvas.width = isRightAngleSwap ? targetH : targetW;
  canvas.height = isRightAngleSwap ? targetW : targetH;

  // Handle arbitrary rotation bounding box when angle isn't a clean 90-degree multiple
  if (rotation !== 0 && rotation !== 90 && rotation !== 180 && rotation !== 270) {
    const rad = (rotation * Math.PI) / 180;
    const cos = Math.abs(Math.cos(rad));
    const sin = Math.abs(Math.sin(rad));
    canvas.width = Math.max(1, Math.round(targetW * cos + targetH * sin));
    canvas.height = Math.max(1, Math.round(targetW * sin + targetH * cos));
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas rendering is unavailable in this browser.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // JPEG does not support alpha transparency; default to clean white backdrop
  if (options.format === 'image/jpeg' || options.backgroundColor) {
    ctx.fillStyle = options.backgroundColor || '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  if (rotation !== 0) {
    ctx.rotate((rotation * Math.PI) / 180);
  }
  const scaleX = options.flipX ? -1 : 1;
  const scaleY = options.flipY ? -1 : 1;
  ctx.scale(scaleX, scaleY);

  const fitMode = options.fitMode || 'stretch';
  if (fitMode === 'cover') {
    const srcRatio = cropW / cropH;
    const dstRatio = targetW / targetH;
    let sx = cropX;
    let sy = cropY;
    let sw = cropW;
    let sh = cropH;
    if (srcRatio > dstRatio) {
      sw = cropH * dstRatio;
      sx = cropX + (cropW - sw) / 2;
    } else {
      sh = cropW / dstRatio;
      sy = cropY + (cropH - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, -targetW / 2, -targetH / 2, targetW, targetH);
  } else if (fitMode === 'contain') {
    const scale = Math.min(targetW / cropW, targetH / cropH);
    const dw = cropW * scale;
    const dh = cropH * scale;
    ctx.drawImage(img, cropX, cropY, cropW, cropH, -dw / 2, -dh / 2, dw, dh);
  } else {
    ctx.drawImage(img, cropX, cropY, cropW, cropH, -targetW / 2, -targetH / 2, targetW, targetH);
  }

  ctx.restore();

  const qualityFactor = Math.max(0.05, Math.min(1, options.quality / 100));
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to encode image output.'));
      },
      options.format,
      options.format === 'image/png' ? undefined : qualityFactor
    );
  });

  const url = URL.createObjectURL(blob);
  return {
    blob,
    url,
    width: canvas.width,
    height: canvas.height,
    size: blob.size,
    format: options.format,
  };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function computeGcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  if (!x || !y) return 1;
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}
