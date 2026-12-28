import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { SeoHead } from './SeoHead';
import { AdSlot } from './AdSlot';
import { ALL_TOOLS } from '../lib/defaults';
import { useAppContext } from '../context/AppContext';

interface ToolPageShellProps {
  toolId: string;
  title: string;
  subtitle: string;
  path: string;
  metaTitle: string;
  metaDescription: string;
  children: React.ReactNode;
  guideTitle?: string;
  guidePoints?: Array<{ heading: string; body: string }>;
}

export function ToolPageShell({
  toolId,
  title,
  subtitle,
  path,
  metaTitle,
  metaDescription,
  children,
  guideTitle = 'Tips for best results',
  guidePoints = [],
}: ToolPageShellProps) {
  const { pageMeta } = useAppContext();
  const currentMeta = pageMeta.find((m) => m.id === toolId);
  const isDisabled = currentMeta?.enabled === false;
  const relatedTools = ALL_TOOLS.filter((t) => t.id !== toolId).slice(0, 4);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: title,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'All',
        description: metaDescription,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: title, item: `${origin}${path}` },
        ],
      },
    ],
  };

  return (
    <div className="bg-white">
      <SeoHead
        title={metaTitle}
        description={metaDescription}
        path={path}
        jsonLd={jsonLd}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-5">
          <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-slate-900 font-medium">{title}</span>
        </nav>

        <header className="max-w-3xl mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-3">
            {title}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">{subtitle}</p>
        </header>

        {isDisabled ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-10 text-center">
            <h2 className="text-lg font-semibold text-slate-900 mb-2">
              This tool is currently paused for maintenance
            </h2>
            <p className="text-sm text-slate-600 mb-5">
              Please explore one of our other browser-based image utilities below.
            </p>
            <Link
              to="/image-resizer"
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Open Image Resizer
            </Link>
          </div>
        ) : (
          children
        )}

        {/* Non-intrusive ad slot positioned cleanly outside the interactive editor */}
        <div className="mt-12">
          <AdSlot placement="tool" />
        </div>

        {guidePoints.length > 0 && (
          <section className="mt-14 pt-12 border-t border-slate-200">
            <h2 className="text-xl font-bold text-slate-900 mb-6">{guideTitle}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {guidePoints.map((pt, i) => (
                <div key={pt.heading} className="space-y-2">
                  <p className="font-mono text-xs text-blue-600 tabular-nums">
                    0{i + 1}
                  </p>
                  <h3 className="text-base font-semibold text-slate-900">{pt.heading}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{pt.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-14 pt-12 border-t border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">More image tools</h2>
            <Link to="/" className="text-sm font-medium text-blue-600 hover:underline">
              View all tools
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedTools.map((tool) => (
              <Link
                key={tool.id}
                to={tool.path}
                className="group rounded-xl border border-slate-200 bg-white p-5 hover:border-blue-300 transition-colors"
              >
                <p className="text-xs text-slate-500 mb-1.5">{tool.category}</p>
                <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-600 transition-colors mb-1.5">
                  {tool.name}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{tool.description}</p>
              </Link>
            ))}
          </div>
        </section>
      </section>
    </div>
  );
}
