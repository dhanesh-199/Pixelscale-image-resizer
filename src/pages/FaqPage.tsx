import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { useAppContext } from '../context/AppContext';

export function FaqPage() {
  const { faqs, settings } = useAppContext();
  const [openId, setOpenId] = useState<string>(faqs[0]?.id || '');

  // Eligible FAQPage JSON-LD strictly mirrors visible FAQ content
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <div className="bg-white">
      <SeoHead
        title={`Frequently Asked Questions | ${settings.brandName}`}
        description="Answers about local browser privacy, supported image formats, bulk ZIP exports, compression quality, and passport photo dimensions."
        path="/faq"
        jsonLd={jsonLd}
      />

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <header className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-3">
            Frequently Asked Questions
          </h1>
          <p className="text-base text-slate-600">
            Everything you need to know about how {settings.brandName} handles image processing, privacy, and supported exports.
          </p>
        </header>

        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {faqs.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="py-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? '' : item.id)}
                  className="w-full flex items-center justify-between gap-4 text-left py-2 cursor-pointer"
                >
                  <div>
                    <p className="text-xs text-slate-500 mb-1">{item.category}</p>
                    <h2 className="text-base font-semibold text-slate-900">{item.question}</h2>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-500 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pt-2 pb-1 text-sm text-slate-600 leading-relaxed max-w-2xl">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-slate-900">Still have a question?</p>
            <p className="text-sm text-slate-600 mt-0.5">Send us a message and our team will follow up promptly.</p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
}
