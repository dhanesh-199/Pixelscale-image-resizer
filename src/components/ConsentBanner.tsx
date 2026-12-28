import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAnalyticsConsent, loadGA4Script, setAnalyticsConsent } from '../lib/analytics';
import { useAppContext } from '../context/AppContext';

export function ConsentBanner() {
  const { settings } = useAppContext();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Only display privacy choice banner if GA4 is actually configured and user hasn't decided
    if (!settings.gaMeasurementId.trim()) return;
    if (getAnalyticsConsent() === 'unset') {
      const timer = window.setTimeout(() => setVisible(true), 2000);
      return () => window.clearTimeout(timer);
    }
  }, [settings.gaMeasurementId]);

  if (!visible) return null;

  const handleAccept = () => {
    setAnalyticsConsent('granted');
    if (settings.gaMeasurementId) loadGA4Script(settings.gaMeasurementId);
    setVisible(false);
  };

  const handleDecline = () => {
    setAnalyticsConsent('denied');
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie and analytics preferences"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-40 rounded-xl border border-slate-200 bg-white/95 backdrop-blur-sm p-5 shadow-lg"
    >
      <p className="text-sm font-semibold text-slate-900 mb-1">Privacy-first analytics</p>
      <p className="text-xs text-slate-600 leading-relaxed mb-4">
        Your images are always processed locally in your browser. We only use optional analytics to understand which tools help most.{' '}
        <Link to="/privacy-policy" className="text-blue-600 hover:underline">
          Privacy Policy
        </Link>
      </p>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={handleDecline}
          className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Decline
        </button>
        <button
          type="button"
          onClick={handleAccept}
          className="px-3.5 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Allow Analytics
        </button>
      </div>
    </div>
  );
}
