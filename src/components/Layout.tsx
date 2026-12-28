import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAppContext } from '../context/AppContext';
import { ALL_TOOLS } from '../lib/defaults';
import { ConsentBanner } from './ConsentBanner';
import { trackEvent } from '../lib/analytics';

export function Layout({ children }: { children: React.ReactNode }) {
  const { settings, isAdmin } = useAppContext();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    const slug = location.pathname === '/' ? 'home' : location.pathname.replace(/^\//, '').replace(/\//g, '-');
    if (!location.pathname.startsWith('/admin')) {
      trackEvent('page_view', slug);
    }
  }, [location.pathname]);

  const navItems = [
    { label: 'Resizer', to: '/image-resizer' },
    { label: 'Compressor', to: '/image-compressor' },
    { label: 'Converter', to: '/image-converter' },
    { label: 'Bulk', to: '/bulk-resizer' },
    { label: 'Blog', to: '/blog' },
  ];

  const isActive = (to: string) =>
    location.pathname === to || (to === '/blog' && location.pathname.startsWith('/blog/'));

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link to="/" className="focus-visible:outline-2 focus-visible:outline-offset-4 rounded-md">
            <BrandLogo name={settings.brandName} />
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:text-blue-600 ${
                  isActive(item.to) ? 'text-blue-600' : 'text-slate-600'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center shrink-0">
            <Link
              to="/image-resizer"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Resize Image
            </Link>
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive(item.to) ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2 mt-2 border-t border-slate-100 grid grid-cols-2 gap-1">
              {ALL_TOOLS.filter((t) => !navItems.some((n) => n.to === t.path)).map((t) => (
                <Link
                  key={t.id}
                  to={t.path}
                  className="px-3 py-2 rounded-lg text-xs text-slate-600 hover:bg-slate-50"
                >
                  {t.shortName}
                </Link>
              ))}
            </div>
            <div className="pt-3 flex flex-col gap-2">
              <Link
                to="/image-resizer"
                className="w-full text-center px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg"
              >
                Resize Image
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-4">
              <Link to="/" className="inline-flex">
                <BrandLogo name={settings.brandName} />
              </Link>
              <p className="text-sm text-slate-600 leading-relaxed max-w-xs">
                {settings.tagline}
              </p>
              <p className="text-xs text-slate-500">
                All image processing runs locally inside your browser.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Core Tools</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                {ALL_TOOLS.filter((t) => t.category === 'Core').map((t) => (
                  <li key={t.id}>
                    <Link to={t.path} className="hover:text-blue-600 transition-colors">
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Converters & Utilities</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                {ALL_TOOLS.filter((t) => t.category !== 'Core').map((t) => (
                  <li key={t.id}>
                    <Link to={t.path} className="hover:text-blue-600 transition-colors">
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Company & Legal</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><Link to="/about" className="hover:text-blue-600 transition-colors">About Us</Link></li>
                <li><Link to="/blog" className="hover:text-blue-600 transition-colors">Blog</Link></li>
                <li><Link to="/faq" className="hover:text-blue-600 transition-colors">FAQ</Link></li>
                <li><Link to="/contact" className="hover:text-blue-600 transition-colors">Contact Us</Link></li>
                <li><Link to="/privacy-policy" className="hover:text-blue-600 transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-blue-600 transition-colors">Terms & Conditions</Link></li>
                <li><Link to="/disclaimer" className="hover:text-blue-600 transition-colors">Disclaimer</Link></li>
                <li>
                  <Link
                    to={isAdmin ? '/admin' : '/admin/login'}
                    className="hover:text-blue-600 transition-colors"
                  >
                    {isAdmin ? 'Admin Dashboard' : 'Admin Sign In'}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <a href={`${import.meta.env.BASE_URL}sitemap.xml`} className="hover:text-slate-900 transition-colors">Sitemap</a>
              <span aria-hidden="true">·</span>
              <a href={`${import.meta.env.BASE_URL}robots.txt`} className="hover:text-slate-900 transition-colors">Robots</a>
              <span aria-hidden="true">·</span>
              <a href={`mailto:${settings.supportEmail}`} className="hover:text-slate-900 transition-colors">
                {settings.supportEmail}
              </a>
            </div>
          </div>
        </div>
      </footer>

      <ConsentBanner />
    </div>
  );
}
