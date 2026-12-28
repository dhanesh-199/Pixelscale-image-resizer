import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { ALL_TOOLS } from '../lib/defaults';
import { useAppContext } from '../context/AppContext';

export function NotFoundPage() {
  const { settings } = useAppContext();

  return (
    <div className="bg-white">
      <SeoHead
        title={`Page Not Found | ${settings.brandName}`}
        description="The requested page could not be found."
        noIndex
      />
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <p className="font-mono text-sm font-medium text-blue-600 mb-2">404</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-3">
          We couldn&rsquo;t find that page
        </h1>
        <p className="text-base text-slate-600 mb-8 max-w-md mx-auto">
          The URL may have changed or been removed. Jump back home or pick one of our popular image tools below.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Return Home
          </Link>
          <Link
            to="/image-resizer"
            className="inline-flex items-center px-5 py-2.5 rounded-lg border border-slate-300 text-slate-800 text-sm font-medium hover:bg-slate-50"
          >
            Open Image Resizer
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
          {ALL_TOOLS.slice(0, 4).map((t) => (
            <Link
              key={t.id}
              to={t.path}
              className="rounded-lg border border-slate-200 p-3 hover:border-blue-300 transition-colors"
            >
              <p className="text-sm font-medium text-slate-900">{t.shortName}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
