import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { useAppContext } from '../context/AppContext';

export function AboutPage() {
  const { settings } = useAppContext();

  return (
    <div className="bg-white">
      <SeoHead
        title={`About Us | ${settings.brandName}`}
        description={`Learn how ${settings.brandName} builds fast, private, browser-based image resizing and optimization tools.`}
        path="/about"
      />
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
        <header>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-4">
            About {settings.brandName}
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            {settings.brandName} was built around a simple premise: everyday image resizing, compression, and format conversion should be fast, accurate, and private by default.
          </p>
        </header>

        <div className="space-y-5 text-base text-slate-700 leading-relaxed">
          <h2 className="text-xl font-bold text-slate-900">Why browser-side processing matters</h2>
          <p>
            Traditional online converters upload every photo you pick to a remote server, queue it behind ads, and return a watermarked or heavily compressed copy. Our tools process JPG, PNG, WEBP, and GIF frames directly inside your browser using the native HTML5 Canvas API.
          </p>
          <h2 className="text-xl font-bold text-slate-900">Built for everyday workflows</h2>
          <p>
            Whether you are preparing social media creatives, resizing product photography in bulk for an online store, formatting passport photos to standard 300 DPI dimensions, or converting blog hero banners to WEBP for faster page loads, every utility lives under one clean roof with consistent keyboard-friendly controls.
          </p>
          <h2 className="text-xl font-bold text-slate-900">Transparency & privacy</h2>
          <p>
            We never retain copies of the photos you edit. Only optional, privacy-conscious usage metrics (such as tool page counts when analytics are enabled) help us improve our tools.
          </p>
        </div>

        <div className="pt-4 flex flex-wrap gap-3">
          <Link
            to="/image-resizer"
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
          >
            Try Image Resizer
          </Link>
          <Link
            to="/contact"
            className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-800 text-sm font-medium hover:bg-slate-50"
          >
            Get in Touch
          </Link>
        </div>
      </section>
    </div>
  );
}
