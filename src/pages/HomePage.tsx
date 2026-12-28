import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Crop,
  FileImage,
  Layers,
  Minimize2,
  Maximize2,
  RotateCw,
  Ruler,
  ShieldCheck,
  UserSquare2,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { AdSlot } from '../components/AdSlot';
import { ALL_TOOLS, HERO_IMAGE, SAMPLE_IMAGE } from '../lib/defaults';
import { useAppContext } from '../context/AppContext';

const TOOL_ICON_MAP: Record<string, React.ReactNode> = {
  'image-resizer': <Maximize2 className="w-5 h-5" />,
  'image-compressor': <Minimize2 className="w-5 h-5" />,
  'image-cropper': <Crop className="w-5 h-5" />,
  'bulk-resizer': <Layers className="w-5 h-5" />,
  'jpg-to-png': <FileImage className="w-5 h-5" />,
  'png-to-jpg': <FileImage className="w-5 h-5" />,
  'webp-converter': <FileImage className="w-5 h-5" />,
  'image-converter': <FileImage className="w-5 h-5" />,
  'passport-photo-resizer': <UserSquare2 className="w-5 h-5" />,
  'image-rotator': <RotateCw className="w-5 h-5" />,
  'aspect-ratio-calculator': <Ruler className="w-5 h-5" />,
};

export function HomePage() {
  const { settings, blogPosts } = useAppContext();
  const latestPosts = blogPosts.slice(0, 3);

  return (
    <div className="bg-white">
      <SeoHead
        title={`${settings.brandName} – Free Online Image Resizer & Optimization Suite`}
        description="Resize, compress, crop, rotate, and convert JPG, PNG, and WEBP images directly in your browser. Fast, private, and built for web teams and creators."
        path="/"
      />

      {/* Hero Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-blue-600 mb-3">
              Browser-native image optimization
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1] mb-5">
              Resize, compress, and convert images without uploading them.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
              Exact pixel sizing, social media presets, side-by-side compression checks, and batch ZIP exports—all processed securely inside your browser tab.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/image-resizer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                Open Image Resizer
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/bulk-resizer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                Bulk Resize ZIP
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[280px] lg:min-h-[380px]">
              <img
                src={HERO_IMAGE}
                alt="Sunlit design studio desk with calibrated monitor displaying crisp mountain landscape photography"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column capability summary strip */}
        <div className="mt-14 pt-10 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="font-mono text-2xl font-medium text-slate-900 tabular-nums">11</p>
            <p className="text-sm text-slate-600 mt-1">Dedicated editing and conversion tools</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-medium text-slate-900 tabular-nums">0</p>
            <p className="text-sm text-slate-600 mt-1">Private image files stored on servers</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-medium text-slate-900 tabular-nums">JPG / PNG / WEBP</p>
            <p className="text-sm text-slate-600 mt-1">Clean browser-side format exports</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-medium text-slate-900 tabular-nums">8 Presets</p>
            <p className="text-sm text-slate-600 mt-1">Instagram, YouTube, LinkedIn, WhatsApp & more</p>
          </div>
        </div>
      </section>

      {/* Complete Tools Directory */}
      <section id="tools" className="bg-slate-50 border-y border-slate-200 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-3">
              Every image utility in one workspace
            </h2>
            <p className="text-base text-slate-600">
              Jump directly into the tool you need—each has its own dedicated interface, keyboard-friendly controls, and instant export.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ALL_TOOLS.map((tool) => (
              <Link
                key={tool.id}
                to={tool.path}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 hover:border-blue-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                      {TOOL_ICON_MAP[tool.id] || <FileImage className="w-5 h-5" />}
                    </span>
                    <span className="text-xs text-slate-500">{tool.category}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition-colors mb-2">
                    {tool.name}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {tool.description}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600">
                  Open tool
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Non-intrusive home ad slot */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <AdSlot placement="home" />
      </div>

      {/* How It Works / Privacy Architecture */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Built for speed, accuracy, and total file privacy
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Instead of uploading confidential client assets, ID photos, or unpublished product launches to remote servers, {settings.brandName} uses your browser's native Canvas encoder to resize and compress instantaneously.
            </p>
            <div className="space-y-5 pt-2">
              <div className="flex gap-4">
                <span className="font-mono text-sm text-blue-600 shrink-0 pt-0.5 tabular-nums">01.</span>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">Drop single or batch images</h3>
                  <p className="text-sm text-slate-600 mt-0.5">Load JPG, PNG, WEBP, or GIF files straight from disk with instant dimension inspection.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <span className="font-mono text-sm text-blue-600 shrink-0 pt-0.5 tabular-nums">02.</span>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">Dial dimensions, format, and quality</h3>
                  <p className="text-sm text-slate-600 mt-0.5">Pick social presets, lock aspect ratios, crop precisely, and compare before/after clarity.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <span className="font-mono text-sm text-blue-600 shrink-0 pt-0.5 tabular-nums">03.</span>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">Download clean, watermark-free files</h3>
                  <p className="text-sm text-slate-600 mt-0.5">Export individual optimized images or bundle dozens into one ZIP archive in seconds.</p>
                </div>
              </div>
            </div>
            <div className="pt-2 flex items-center gap-2 text-sm text-slate-600">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Zero server-side retention for uploaded photos</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/3]">
              <img
                src={SAMPLE_IMAGE}
                alt="High-resolution architectural coastal terraces demonstrating crisp image resizing and color retention"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>Reference image ready inside every tool via &ldquo;Try Sample Photo&rdquo;</span>
              <Link to="/image-resizer" className="text-blue-600 hover:underline font-medium">
                Test now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Guides / Blog */}
      <section className="border-t border-slate-200 bg-slate-50 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">
                Guides on image speed and formats
              </h2>
              <p className="text-base text-slate-600">
                Practical tutorials covering compression ratios, Core Web Vitals, and social media specs.
              </p>
            </div>
            <Link to="/blog" className="text-sm font-medium text-blue-600 hover:underline whitespace-nowrap shrink-0">
              Read all articles
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestPosts.map((post) => (
              <Link
                key={post.id}
                to={`/blog/${post.slug}`}
                className="group flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden hover:border-blue-300 transition-colors"
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img
                    src={post.coverImage}
                    alt={post.altText}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{post.readTimeMinutes} min read</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-600 transition-colors mb-2 leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 mt-auto">
                    {post.excerpt}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet bottom CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-3">
          Ready to optimize your next image?
        </h2>
        <p className="text-base text-slate-600 max-w-xl mx-auto mb-7">
          No watermarks, no sign-up walls, and complete privacy right inside your browser.
        </p>
        <Link
          to="/image-resizer"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg brand-gradient text-white text-sm font-medium hover:opacity-95 transition-opacity"
        >
          Start Resizing Free
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
