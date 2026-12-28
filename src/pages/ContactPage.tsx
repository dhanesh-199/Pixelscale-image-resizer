import { useState, type FormEvent } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useAppContext } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export function ContactPage() {
  const { settings } = useAppContext();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot spam trap

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    // Client-side honeypot exit
    if (website.trim().length > 0) {
      setSubmitted(true);
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      setError('Please enter your name (2–100 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 200) {
      setError('Please enter a valid email address.');
      return;
    }
    if (cleanSubject.length < 3 || cleanSubject.length > 160) {
      setError('Please enter a subject (3–160 characters).');
      return;
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 4000) {
      setError('Please include a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      // Server-side rate-limited validation check (gracefully skipped if static hosting only)
      try {
        const res = await fetch('/api/contact/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: cleanName,
            email: cleanEmail,
            subject: cleanSubject,
            message: cleanMessage,
            website,
          }),
        });
        if (res.status === 429) {
          setError('Too many messages sent recently. Please wait a few minutes and try again.');
          setSubmitting(false);
          return;
        }
        if (res.status === 400) {
          const data = (await res.json()) as { error?: string };
          setError(data.error || 'Please check your entries and try again.');
          setSubmitting(false);
          return;
        }
      } catch {
        // Static Firebase Hosting fallback: continue directly to Firestore validated write
      }

      await addDoc(collection(db, 'contactMessages'), {
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
        status: 'new',
        createdAt: serverTimestamp(),
      });

      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'contactMessages');
      } catch {
        setError('Unable to send your message right now. Please try emailing us directly.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <SeoHead
        title={`Contact Us | ${settings.brandName}`}
        description={`Reach out to the ${settings.brandName} team for support, feedback, partnerships, or feature suggestions.`}
        path="/contact"
      />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Contact Us
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Have a question about an image tool, found a browser quirk, or want to suggest a new preset? Send us a message directly.
            </p>
            <div className="pt-4 border-t border-slate-200 space-y-3 text-sm text-slate-600">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                <a href={`mailto:${settings.supportEmail}`} className="text-slate-900 hover:text-blue-600 font-medium">
                  {settings.supportEmail}
                </a>
              </div>
              <p className="text-xs text-slate-500">
                Submissions are stored securely in Firestore and accessible only to authorized administrators.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
                <h2 className="text-xl font-bold text-slate-900 mb-2">Message received</h2>
                <p className="text-sm text-slate-700 mb-6">
                  Thank you for reaching out. Your inquiry has been saved securely and our team will review it soon.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 text-sm font-medium text-emerald-800 border border-emerald-300 rounded-lg hover:bg-emerald-100 cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5" noValidate>
                {/* Hidden honeypot field for basic spam bot prevention */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Leave empty</label>
                  <input
                    id="contact-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={200}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    maxLength={160}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    maxLength={4000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none resize-y"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
