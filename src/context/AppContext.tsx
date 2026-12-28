import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
} from '../lib/firebase';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_FAQS,
  DEFAULT_PAGE_META,
  DEFAULT_SETTINGS,
} from '../lib/defaults';
import { loadGA4Script } from '../lib/analytics';
import type { BlogPost, FaqItem, PageMetaItem, SiteSettings } from '../lib/types';

interface AppContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminChecked: boolean;
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  settings: SiteSettings;
  blogPosts: BlogPost[];
  faqs: FaqItem[];
  pageMeta: PageMetaItem[];
  refreshPublicContent: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function toDateOrNull(val: unknown): Date | null {
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate();
  }
  if (val instanceof Date) return val;
  return null;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(DEFAULT_BLOG_POSTS);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);
  const [pageMeta, setPageMeta] = useState<PageMetaItem[]>(DEFAULT_PAGE_META);

  const checkAdminRole = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setIsAdmin(false);
      setAdminChecked(true);
      return;
    }
    const email = currentUser.email?.toLowerCase() || '';
    if (currentUser.emailVerified && email === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
      setIsAdmin(true);
      setAdminChecked(true);
      return;
    }
    if (!currentUser.emailVerified) {
      setIsAdmin(false);
      setAdminChecked(true);
      return;
    }
    try {
      const snap = await getDoc(doc(db, 'admins', currentUser.uid));
      setIsAdmin(snap.exists());
    } catch {
      setIsAdmin(false);
    } finally {
      setAdminChecked(true);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      setAdminChecked(false);
      void checkAdminRole(u);
    });
    return unsub;
  }, [checkAdminRole]);

  const refreshPublicContent = useCallback(async () => {
    // Load global settings
    try {
      const settingsSnap = await getDoc(doc(db, 'siteSettings', 'general'));
      if (settingsSnap.exists()) {
        const d = settingsSnap.data();
        const merged: SiteSettings = {
          brandName: typeof d.brandName === 'string' && d.brandName ? d.brandName : DEFAULT_SETTINGS.brandName,
          tagline: typeof d.tagline === 'string' && d.tagline ? d.tagline : DEFAULT_SETTINGS.tagline,
          supportEmail: typeof d.supportEmail === 'string' && d.supportEmail ? d.supportEmail : DEFAULT_SETTINGS.supportEmail,
          gaMeasurementId: typeof d.gaMeasurementId === 'string' ? d.gaMeasurementId : DEFAULT_SETTINGS.gaMeasurementId,
          gscVerificationCode: typeof d.gscVerificationCode === 'string' ? d.gscVerificationCode : DEFAULT_SETTINGS.gscVerificationCode,
          adsEnabled: Boolean(d.adsEnabled),
          adsenseClientId: typeof d.adsenseClientId === 'string' ? d.adsenseClientId : '',
          homeAdSlot: typeof d.homeAdSlot === 'string' ? d.homeAdSlot : '',
          toolAdSlot: typeof d.toolAdSlot === 'string' ? d.toolAdSlot : '',
          blogAdSlot: typeof d.blogAdSlot === 'string' ? d.blogAdSlot : '',
        };
        setSettings(merged);
        if (merged.gaMeasurementId) loadGA4Script(merged.gaMeasurementId);
      } else if (DEFAULT_SETTINGS.gaMeasurementId) {
        loadGA4Script(DEFAULT_SETTINGS.gaMeasurementId);
      }
    } catch {
      if (DEFAULT_SETTINGS.gaMeasurementId) loadGA4Script(DEFAULT_SETTINGS.gaMeasurementId);
    }

    // Load published blog posts
    try {
      const q = query(collection(db, 'blogPosts'), where('published', '==', true), limit(40));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const list: BlogPost[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            title: String(d.title || ''),
            slug: String(d.slug || docSnap.id),
            excerpt: String(d.excerpt || ''),
            content: String(d.content || ''),
            category: (d.category || 'Resizing') as BlogPost['category'],
            coverImage: String(d.coverImage || ''),
            altText: String(d.altText || d.title || 'Article illustration'),
            authorName: String(d.authorName || 'PixelScale Editorial'),
            readTimeMinutes: Number(d.readTimeMinutes) || 4,
            metaTitle: String(d.metaTitle || d.title || ''),
            metaDescription: String(d.metaDescription || d.excerpt || ''),
            published: Boolean(d.published),
            createdAt: toDateOrNull(d.createdAt),
            updatedAt: toDateOrNull(d.updatedAt),
          };
        });
        list.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
        setBlogPosts(list);
      } else {
        setBlogPosts(DEFAULT_BLOG_POSTS);
      }
    } catch {
      setBlogPosts(DEFAULT_BLOG_POSTS);
    }

    // Load visible FAQs
    try {
      const q = query(collection(db, 'faqs'), where('visible', '==', true), limit(50));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const list: FaqItem[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            question: String(d.question || ''),
            answer: String(d.answer || ''),
            category: (d.category || 'General') as FaqItem['category'],
            order: Number(d.order) || 0,
            visible: Boolean(d.visible),
            createdAt: toDateOrNull(d.createdAt),
            updatedAt: toDateOrNull(d.updatedAt),
          };
        });
        list.sort((a, b) => a.order - b.order);
        setFaqs(list);
      } else {
        setFaqs(DEFAULT_FAQS);
      }
    } catch {
      setFaqs(DEFAULT_FAQS);
    }

    // Load page SEO metadata & tool flags
    try {
      const snap = await getDocs(query(collection(db, 'pageMeta'), limit(50)));
      if (!snap.empty) {
        const map = new Map<string, PageMetaItem>();
        for (const base of DEFAULT_PAGE_META) map.set(base.id, base);
        for (const docSnap of snap.docs) {
          const d = docSnap.data();
          map.set(docSnap.id, {
            id: docSnap.id,
            path: String(d.path || `/${docSnap.id}`),
            title: String(d.title || ''),
            description: String(d.description || ''),
            enabled: d.enabled !== false,
          });
        }
        setPageMeta(Array.from(map.values()));
      }
    } catch {
      setPageMeta(DEFAULT_PAGE_META);
    }
  }, []);

  useEffect(() => {
    void refreshPublicContent();
  }, [refreshPublicContent]);

  // Inject Google Search Console verification meta tag when configured
  useEffect(() => {
    const code = settings.gscVerificationCode.trim();
    if (!code) return;
    let tag = document.querySelector<HTMLMetaElement>('meta[name="google-site-verification"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.name = 'google-site-verification';
      document.head.appendChild(tag);
    }
    tag.content = code;
  }, [settings.gscVerificationCode]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      return { ok: false, error: msg };
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        adminChecked,
        signInWithGoogle,
        logout,
        settings,
        blogPosts,
        faqs,
        pageMeta,
        refreshPublicContent,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider.');
  return ctx;
}
