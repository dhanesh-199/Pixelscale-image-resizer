import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import type { AnalyticsEventType, DeviceCategory } from './types';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const CONSENT_STORAGE_KEY = 'pixelscale_analytics_consent';
let loadedMeasurementId = '';

export function getAnalyticsConsent(): 'granted' | 'denied' | 'unset' {
  try {
    const val = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === 'granted' || val === 'denied') return val;
  } catch {
    // Ignore storage errors
  }
  return 'unset';
}

export function setAnalyticsConsent(value: 'granted' | 'denied'): void {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, value);
  } catch {
    // Ignore storage errors
  }
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      analytics_storage: value,
    });
  }
}

export function loadGA4Script(measurementId: string): void {
  const id = measurementId.trim();
  if (!id || !/^G-[A-Z0-9]+$/i.test(id)) return;
  if (loadedMeasurementId === id) return;
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (getAnalyticsConsent() === 'denied') return;

  window.dataLayer = window.dataLayer || [];
  function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  }
  window.gtag = gtag;

  gtag('consent', 'default', {
    analytics_storage: getAnalyticsConsent() === 'granted' ? 'granted' : 'denied',
  });
  gtag('js', new Date());
  gtag('config', id, { anonymize_ip: true });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
  loadedMeasurementId = id;
}

export function detectDeviceCategory(): DeviceCategory {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export function sanitizeToolId(raw: string): string {
  const cleaned = raw.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 64);
  return cleaned.length >= 2 ? cleaned : 'home';
}

// Sends event to GA4 (when configured & consented) and anonymously logs aggregate event in Firestore
export function trackEvent(
  eventType: AnalyticsEventType,
  toolId: string,
  extra?: Record<string, string | number>
): void {
  const safeTool = sanitizeToolId(toolId);

  if (typeof window !== 'undefined' && typeof window.gtag === 'function' && getAnalyticsConsent() === 'granted') {
    window.gtag('event', eventType, {
      tool_id: safeTool,
      device_category: detectDeviceCategory(),
      ...extra,
    });
  }

  // Only write anonymous usage metrics to Firestore when user has not explicitly declined analytics
  if (getAnalyticsConsent() === 'denied') return;

  void addDoc(collection(db, 'analyticsEvents'), {
    eventType,
    toolId: safeTool,
    deviceCategory: detectDeviceCategory(),
    createdAt: serverTimestamp(),
  }).catch(() => {
    // Non-blocking: analytics logging should never interrupt user image tools
  });
}
