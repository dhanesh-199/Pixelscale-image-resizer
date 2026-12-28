import { useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotProps {
  placement: 'home' | 'tool' | 'blog';
  className?: string;
}

/**
 * Non-intrusive Google AdSense placement area.
 * Renders cleanly outside image editing canvases and stays completely hidden
 * unless configured and enabled by the site administrator.
 */
export function AdSlot({ placement, className = '' }: AdSlotProps) {
  const { settings } = useAppContext();
  const initialized = useRef(false);

  const slotId =
    placement === 'home'
      ? settings.homeAdSlot
      : placement === 'tool'
      ? settings.toolAdSlot
      : settings.blogAdSlot;

  const clientId = settings.adsenseClientId.trim();
  const isReady = settings.adsEnabled && /^ca-pub-\d+$/i.test(clientId) && slotId.trim().length > 0;

  useEffect(() => {
    if (!isReady || initialized.current) return;
    const scriptId = 'adsense-script';
    if (!document.getElementById(scriptId)) {
      const s = document.createElement('script');
      s.id = scriptId;
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
      document.head.appendChild(s);
    }
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      initialized.current = true;
    } catch {
      // Ad blocker or sandbox environment
    }
  }, [isReady, clientId]);

  if (!isReady) return null;

  return (
    <aside
      aria-label="Advertisement"
      className={`w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50/70 py-3 px-4 text-center ${className}`}
    >
      <p className="text-[11px] text-slate-400 mb-2">Advertisement</p>
      <ins
        className="adsbygoogle block"
        style={{ display: 'block' }}
        data-ad-client={clientId}
        data-ad-slot={slotId.trim()}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
