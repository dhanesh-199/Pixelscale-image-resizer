import { SeoHead } from '../components/SeoHead';
import { useAppContext } from '../context/AppContext';

interface LegalPageProps {
  variant: 'privacy' | 'terms' | 'disclaimer';
}

export function LegalPage({ variant }: LegalPageProps) {
  const { settings } = useAppContext();
  const brand = settings.brandName;

  const content = {
    privacy: {
      title: 'Privacy Policy',
      path: '/privacy-policy',
      description: `Read how ${brand} protects your images and handles optional analytics and contact submissions.`,
      sections: [
        {
          heading: '1. Local Image Processing',
          body: `${brand} processes images directly inside your web browser using client-side APIs (HTML5 Canvas). Your private photographs, passport photos, and batch assets are not uploaded to or permanently stored on our servers.`,
        },
        {
          heading: '2. Contact Form Submissions',
          body: 'When you voluntarily submit our contact form, we store your name, email address, subject, and message in Cloud Firestore strictly to respond to your inquiry. Only authorized administrators can read these records.',
        },
        {
          heading: '3. Cookies & Optional Analytics',
          body: 'If enabled by the site administrator, Google Analytics 4 (GA4) collects anonymized usage signals (such as page views, device category, and tool interactions) subject to your consent choice. You may decline analytics at any time via the consent prompt.',
        },
        {
          heading: '4. Third-Party Advertising',
          body: 'Non-intrusive advertising slots (such as Google AdSense) may be enabled on informational and tool pages. Third-party ad partners may use cookies in accordance with their own privacy policies and applicable regional regulations.',
        },
        {
          heading: '5. Contact Regarding Privacy',
          body: `If you wish to request deletion of a contact message you sent us, please write to ${settings.supportEmail}.`,
        },
      ],
    },
    terms: {
      title: 'Terms and Conditions',
      path: '/terms',
      description: `Terms governing the use of ${brand} online image editing tools and content.`,
      sections: [
        {
          heading: '1. Acceptance of Terms',
          body: `By accessing or using ${brand}, you agree to follow these Terms and Conditions and all applicable local, national, and international laws.`,
        },
        {
          heading: '2. Permitted Use',
          body: 'You retain full ownership and responsibility for any images you process in your browser. You agree not to abuse backend endpoints, submit spam through contact forms, or attempt unauthorized access to admin routes.',
        },
        {
          heading: '3. Accuracy of Output',
          body: 'Image encoders and preset sizes are provided as practical conveniences. Always inspect exported files before publishing, printing, or submitting official documents.',
        },
        {
          heading: '4. Service Availability',
          body: 'We may update, add, or pause individual tools and editorial content from time to time without prior notice to improve performance and reliability.',
        },
        {
          heading: '5. Limitation of Liability',
          body: `${brand} is provided "as is" without warranties of any kind. We are not liable for any indirect loss arising from the use of browser-processed files or third-party services.`,
        },
      ],
    },
    disclaimer: {
      title: 'Disclaimer',
      path: '/disclaimer',
      description: `Important usage disclaimers for ${brand}, passport photo presets, and editorial guides.`,
      sections: [
        {
          heading: 'General Information',
          body: `The tools, dimensions, and blog guides published on ${brand} are offered for general informational and productivity purposes.`,
        },
        {
          heading: 'Passport & Visa Presets',
          body: 'Digital passport photo dimensions reflect commonly published guidelines at 300 DPI. Official government agencies frequently update framing, background, lighting, and file-size rules. Please verify final photos with the issuing authority before submitting.',
        },
        {
          heading: 'SEO & Performance Results',
          body: 'Optimizing images supports faster page loading and improved user experience, but we do not guarantee search engine rankings, automatic indexing, or advertising network approval.',
        },
      ],
    },
  }[variant];

  return (
    <div className="bg-white">
      <SeoHead title={`${content.title} | ${brand}`} description={content.description} path={content.path} />
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
        <header className="border-b border-slate-200 pb-6">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-2">
            {content.title}
          </h1>
          <p className="text-xs text-slate-500">Last updated: December 2026</p>
        </header>
        <div className="space-y-6">
          {content.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h2 className="text-lg font-semibold text-slate-900">{sec.heading}</h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{sec.body}</p>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
