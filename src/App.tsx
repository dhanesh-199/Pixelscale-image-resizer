import { lazy, Suspense } from 'react';
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';

// Lazy-loaded routes for optimal Core Web Vitals & code splitting
const ImageResizerPage = lazy(() =>
  import('./pages/ImageResizerPage').then((m) => ({ default: m.ImageResizerPage }))
);
const BulkResizerPage = lazy(() =>
  import('./pages/BulkResizerPage').then((m) => ({ default: m.BulkResizerPage }))
);
const ImageCropperPage = lazy(() =>
  import('./pages/ImageCropperPage').then((m) => ({ default: m.ImageCropperPage }))
);
const PassportPhotoPage = lazy(() =>
  import('./pages/PassportPhotoPage').then((m) => ({ default: m.PassportPhotoPage }))
);
const ImageRotatorPage = lazy(() =>
  import('./pages/ImageRotatorPage').then((m) => ({ default: m.ImageRotatorPage }))
);
const AspectRatioCalculatorPage = lazy(() =>
  import('./pages/AspectRatioCalculatorPage').then((m) => ({ default: m.AspectRatioCalculatorPage }))
);
const BlogPage = lazy(() => import('./pages/BlogPage').then((m) => ({ default: m.BlogPage })));
const BlogDetailPage = lazy(() =>
  import('./pages/BlogDetailPage').then((m) => ({ default: m.BlogDetailPage }))
);
const FaqPage = lazy(() => import('./pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })));
const AdminLoginPage = lazy(() =>
  import('./pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function RouteFallback() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center text-sm text-slate-500">
      Loading tool...
    </div>
  );
}

const isGitHubPages =
  typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io');
const AppRouter = isGitHubPages ? HashRouter : BrowserRouter;

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter>
          <Layout>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />

                {/* Core image processing tools */}
                <Route path="/image-resizer" element={<ImageResizerPage />} />
                <Route
                  path="/image-compressor"
                  element={
                    <ImageResizerPage
                      toolId="image-compressor"
                      title="Image Compressor"
                      subtitle="Reduce JPG, PNG, and WEBP file sizes directly in your browser while inspecting sharpness with a live before/after slider."
                      path="/image-compressor"
                      metaTitle="Image Compressor – Reduce Image Size Without Blur | PixelScale"
                      metaDescription="Compress JPG, PNG, and WEBP photos locally in your browser with real-time file size comparison."
                      defaultFormat="image/webp"
                      defaultQuality={68}
                      lockToCompress
                    />
                  }
                />
                <Route
                  path="/jpg-to-png"
                  element={
                    <ImageResizerPage
                      toolId="jpg-to-png"
                      title="JPG to PNG Converter"
                      subtitle="Convert JPEG photographs into lossless PNG files privately in your browser with optional resizing."
                      path="/jpg-to-png"
                      metaTitle="JPG to PNG Converter – Fast Lossless Conversion | PixelScale"
                      metaDescription="Convert JPG and JPEG images to lossless PNG format right in your browser with zero uploads."
                      defaultFormat="image/png"
                      lockFormat="image/png"
                    />
                  }
                />
                <Route
                  path="/png-to-jpg"
                  element={
                    <ImageResizerPage
                      toolId="png-to-jpg"
                      title="PNG to JPG Converter"
                      subtitle="Convert large PNG graphics into compact JPG files with customizable background fill and quality slider."
                      path="/png-to-jpg"
                      metaTitle="PNG to JPG Converter – Shrink PNG File Size | PixelScale"
                      metaDescription="Convert PNG images to lightweight JPG files with adjustable quality and white background flattening."
                      defaultFormat="image/jpeg"
                      defaultQuality={84}
                      lockFormat="image/jpeg"
                    />
                  }
                />
                <Route
                  path="/webp-converter"
                  element={
                    <ImageResizerPage
                      toolId="webp-converter"
                      title="WEBP Converter"
                      subtitle="Convert JPG, PNG, and GIF frames into modern WEBP format built for faster page speeds and smaller payloads."
                      path="/webp-converter"
                      metaTitle="WEBP Converter – Convert Images to Modern WEBP | PixelScale"
                      metaDescription="Convert JPG, PNG, and GIF frames into optimized WEBP images privately inside your browser."
                      defaultFormat="image/webp"
                      defaultQuality={80}
                      lockFormat="image/webp"
                    />
                  }
                />
                <Route
                  path="/image-converter"
                  element={
                    <ImageResizerPage
                      toolId="image-converter"
                      title="Image Format Converter"
                      subtitle="Switch effortlessly between JPG, PNG, and WEBP with live file size comparison and full dimension control."
                      path="/image-converter"
                      metaTitle="Image Format Converter – JPG, PNG & WEBP | PixelScale"
                      metaDescription="Convert images between JPG, PNG, and WEBP formats directly inside your browser."
                      defaultFormat="image/webp"
                      defaultQuality={82}
                    />
                  }
                />
                <Route path="/image-cropper" element={<ImageCropperPage />} />
                <Route path="/bulk-resizer" element={<BulkResizerPage />} />
                <Route path="/passport-photo-resizer" element={<PassportPhotoPage />} />
                <Route path="/image-rotator" element={<ImageRotatorPage />} />
                <Route path="/aspect-ratio-calculator" element={<AspectRatioCalculatorPage />} />

                {/* Editorial & informational pages */}
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogDetailPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy-policy" element={<LegalPage variant="privacy" />} />
                <Route path="/terms" element={<LegalPage variant="terms" />} />
                <Route path="/disclaimer" element={<LegalPage variant="disclaimer" />} />

                {/* Protected admin routes (excluded from sitemap & robots) */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />

                {/* Custom 404 */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </Layout>
        </AppRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
