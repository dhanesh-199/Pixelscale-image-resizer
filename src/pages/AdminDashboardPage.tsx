import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  Check,
  Database,
  FileText,
  Globe,
  HelpCircle,
  Inbox,
  LogOut,
  Plus,
  Settings,
  Trash2,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useAppContext } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { ALL_TOOLS, DEFAULT_BLOG_POSTS, DEFAULT_FAQS, DEFAULT_PAGE_META } from '../lib/defaults';
import type {
  AnalyticsEventRecord,
  BlogCategory,
  BlogPost,
  ContactMessage,
  ContactStatus,
  FaqCategory,
  FaqItem,
  PageMetaItem,
  SiteSettings,
} from '../lib/types';

type TabId = 'overview' | 'blog' | 'faqs' | 'messages' | 'seo' | 'settings';

function toDateOrNull(val: unknown): Date | null {
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate();
  }
  return null;
}

export function AdminDashboardPage() {
  const { user, authReady, isAdmin, adminChecked, logout, settings, refreshPublicContent } = useAppContext();
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [metaList, setMetaList] = useState<PageMetaItem[]>(DEFAULT_PAGE_META);
  const [events, setEvents] = useState<AnalyticsEventRecord[]>([]);
  const [formSettings, setFormSettings] = useState<SiteSettings>(settings);

  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Blog editor state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postForm, setPostForm] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category: 'Resizing' as BlogCategory,
    coverImage: '/src/assets/images/blog_compression_guide_1798455763824.jpg',
    altText: '',
    authorName: 'PixelScale Editorial',
    readTimeMinutes: 4,
    metaTitle: '',
    metaDescription: '',
    published: true,
  });

  // FAQ editor state
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqForm, setFaqForm] = useState({
    question: '',
    answer: '',
    category: 'General' as FaqCategory,
    order: 1,
    visible: true,
  });

  useEffect(() => {
    setFormSettings(settings);
  }, [settings]);

  const showToast = (msg: string) => {
    setNotice(msg);
    setErrorMsg('');
    window.setTimeout(() => setNotice(''), 3200);
  };

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [postSnap, faqSnap, msgSnap, metaSnap, evtSnap] = await Promise.all([
        getDocs(query(collection(db, 'blogPosts'), limit(100))),
        getDocs(query(collection(db, 'faqs'), limit(100))),
        getDocs(query(collection(db, 'contactMessages'), limit(100))),
        getDocs(query(collection(db, 'pageMeta'), limit(60))),
        getDocs(query(collection(db, 'analyticsEvents'), limit(400))),
      ]);

      setPosts(
        postSnap.docs
          .map((d) => {
            const x = d.data();
            return {
              id: d.id,
              title: String(x.title || ''),
              slug: String(x.slug || ''),
              excerpt: String(x.excerpt || ''),
              content: String(x.content || ''),
              category: (x.category || 'Resizing') as BlogCategory,
              coverImage: String(x.coverImage || ''),
              altText: String(x.altText || ''),
              authorName: String(x.authorName || ''),
              readTimeMinutes: Number(x.readTimeMinutes) || 4,
              metaTitle: String(x.metaTitle || ''),
              metaDescription: String(x.metaDescription || ''),
              published: Boolean(x.published),
              createdAt: toDateOrNull(x.createdAt),
              updatedAt: toDateOrNull(x.updatedAt),
            };
          })
          .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      );

      setFaqs(
        faqSnap.docs
          .map((d) => {
            const x = d.data();
            return {
              id: d.id,
              question: String(x.question || ''),
              answer: String(x.answer || ''),
              category: (x.category || 'General') as FaqCategory,
              order: Number(x.order) || 0,
              visible: Boolean(x.visible),
              createdAt: toDateOrNull(x.createdAt),
              updatedAt: toDateOrNull(x.updatedAt),
            };
          })
          .sort((a, b) => a.order - b.order)
      );

      setMessages(
        msgSnap.docs
          .map((d) => {
            const x = d.data();
            return {
              id: d.id,
              name: String(x.name || ''),
              email: String(x.email || ''),
              subject: String(x.subject || ''),
              message: String(x.message || ''),
              status: (x.status || 'new') as ContactStatus,
              createdAt: toDateOrNull(x.createdAt),
            };
          })
          .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      );

      const metaMap = new Map<string, PageMetaItem>();
      for (const m of DEFAULT_PAGE_META) metaMap.set(m.id, m);
      for (const d of metaSnap.docs) {
        const x = d.data();
        metaMap.set(d.id, {
          id: d.id,
          path: String(x.path || `/${d.id}`),
          title: String(x.title || ''),
          description: String(x.description || ''),
          enabled: x.enabled !== false,
        });
      }
      setMetaList(Array.from(metaMap.values()));

      setEvents(
        evtSnap.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            eventType: x.eventType,
            toolId: String(x.toolId || 'home'),
            deviceCategory: x.deviceCategory || 'desktop',
            createdAt: toDateOrNull(x.createdAt),
          };
        })
      );
    } catch (err) {
      setErrorMsg('Unable to load some Firestore records. Verify rules and permissions.');
      try {
        handleFirestoreError(err, OperationType.LIST, 'admin-dashboard');
      } catch {
        // Logged above
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) void loadAdminData();
  }, [isAdmin, loadAdminData]);

  const analyticsSummary = useMemo(() => {
    const pageViews = events.filter((e) => e.eventType === 'page_view').length;
    const uploads = events.filter((e) => e.eventType === 'image_upload').length;
    const resizes = events.filter((e) => e.eventType === 'resize_complete').length;
    const downloads = events.filter((e) => e.eventType === 'download_click').length;

    const byTool = new Map<string, number>();
    const byDevice = new Map<string, number>();
    for (const e of events) {
      byTool.set(e.toolId, (byTool.get(e.toolId) || 0) + 1);
      byDevice.set(e.deviceCategory, (byDevice.get(e.deviceCategory) || 0) + 1);
    }
    const topTools = Array.from(byTool.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([tool, count]) => ({ tool, count }));

    return {
      pageViews,
      uploads,
      resizes,
      downloads,
      topTools,
      desktop: byDevice.get('desktop') || 0,
      tablet: byDevice.get('tablet') || 0,
      mobile: byDevice.get('mobile') || 0,
    };
  }, [events]);

  if (!authReady || (user && !adminChecked)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
        Verifying administrator access...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleSeedStarterData = async () => {
    setErrorMsg('');
    try {
      for (const p of DEFAULT_BLOG_POSTS) {
        await setDoc(doc(db, 'blogPosts', p.id), {
          title: p.title,
          slug: p.slug,
          excerpt: p.excerpt,
          content: p.content,
          category: p.category,
          coverImage: p.coverImage,
          altText: p.altText,
          authorName: p.authorName,
          readTimeMinutes: p.readTimeMinutes,
          metaTitle: p.metaTitle,
          metaDescription: p.metaDescription,
          published: p.published,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const f of DEFAULT_FAQS) {
        await setDoc(doc(db, 'faqs', f.id), {
          question: f.question,
          answer: f.answer,
          category: f.category,
          order: f.order,
          visible: f.visible,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await setDoc(doc(db, 'siteSettings', 'general'), {
        ...formSettings,
        updatedAt: serverTimestamp(),
      });
      await loadAdminData();
      await refreshPublicContent();
      showToast('Starter blog articles, FAQs, and settings synced to Firestore.');
    } catch (err) {
      setErrorMsg('Failed to seed starter records.');
      handleFirestoreError(err, OperationType.WRITE, 'seed');
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const slug = postForm.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!slug || postForm.title.trim().length < 3 || postForm.content.trim().length < 20) {
      setErrorMsg('Please enter a valid title, slug, and at least 20 characters of content.');
      return;
    }
    const payload = {
      title: postForm.title.trim().slice(0, 140),
      slug: slug.slice(0, 120),
      excerpt: (postForm.excerpt.trim() || postForm.title.trim()).slice(0, 320),
      content: postForm.content.trim().slice(0, 30000),
      category: postForm.category,
      coverImage: postForm.coverImage.trim() || '/src/assets/images/blog_compression_guide_1798455763824.jpg',
      altText: (postForm.altText.trim() || postForm.title.trim()).slice(0, 200),
      authorName: (postForm.authorName.trim() || 'PixelScale Editorial').slice(0, 80),
      readTimeMinutes: Math.max(1, Math.min(60, Math.round(postForm.readTimeMinutes || 4))),
      metaTitle: (postForm.metaTitle.trim() || postForm.title.trim()).slice(0, 120),
      metaDescription: (postForm.metaDescription.trim() || postForm.excerpt.trim() || postForm.title.trim()).slice(0, 220),
      published: postForm.published,
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingPostId) {
        await updateDoc(doc(db, 'blogPosts', editingPostId), payload);
        showToast('Article updated.');
      } else {
        await addDoc(collection(db, 'blogPosts'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        showToast('Article created.');
      }
      setEditingPostId(null);
      setPostForm({
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        category: 'Resizing',
        coverImage: '/src/assets/images/blog_compression_guide_1798455763824.jpg',
        altText: '',
        authorName: 'PixelScale Editorial',
        readTimeMinutes: 4,
        metaTitle: '',
        metaDescription: '',
        published: true,
      });
      await loadAdminData();
      await refreshPublicContent();
    } catch (err) {
      setErrorMsg('Could not save article. Check field lengths and try again.');
      handleFirestoreError(err, OperationType.WRITE, 'blogPosts');
    }
  };

  const handleDeletePost = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'blogPosts', id));
      setPosts((prev) => prev.filter((p) => p.id !== id));
      await refreshPublicContent();
      showToast('Article deleted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `blogPosts/${id}`);
    }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (faqForm.question.trim().length < 5 || faqForm.answer.trim().length < 10) {
      setErrorMsg('Question (5+ chars) and answer (10+ chars) are required.');
      return;
    }
    const payload = {
      question: faqForm.question.trim().slice(0, 240),
      answer: faqForm.answer.trim().slice(0, 2000),
      category: faqForm.category,
      order: Math.max(0, Math.min(1000, Math.round(faqForm.order || 0))),
      visible: faqForm.visible,
      updatedAt: serverTimestamp(),
    };
    try {
      if (editingFaqId) {
        await updateDoc(doc(db, 'faqs', editingFaqId), payload);
        showToast('FAQ updated.');
      } else {
        await addDoc(collection(db, 'faqs'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        showToast('FAQ added.');
      }
      setEditingFaqId(null);
      setFaqForm({ question: '', answer: '', category: 'General', order: faqs.length + 1, visible: true });
      await loadAdminData();
      await refreshPublicContent();
    } catch (err) {
      setErrorMsg('Failed to save FAQ item.');
      handleFirestoreError(err, OperationType.WRITE, 'faqs');
    }
  };

  const handleDeleteFaq = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'faqs', id));
      setFaqs((prev) => prev.filter((f) => f.id !== id));
      await refreshPublicContent();
      showToast('FAQ deleted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `faqs/${id}`);
    }
  };

  const handleUpdateMessageStatus = async (id: string, status: ContactStatus) => {
    try {
      await updateDoc(doc(db, 'contactMessages', id), { status });
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      showToast(`Message marked ${status}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `contactMessages/${id}`);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'contactMessages', id));
      setMessages((prev) => prev.filter((m) => m.id !== id));
      showToast('Message removed.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `contactMessages/${id}`);
    }
  };

  const handleSaveMeta = async (item: PageMetaItem) => {
    try {
      await setDoc(doc(db, 'pageMeta', item.id), {
        path: item.path,
        title: item.title.trim().slice(0, 120),
        description: item.description.trim().slice(0, 240),
        enabled: item.enabled,
        updatedAt: serverTimestamp(),
      });
      await refreshPublicContent();
      showToast(`Saved SEO config for ${item.path}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `pageMeta/${item.id}`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await setDoc(doc(db, 'siteSettings', 'general'), {
        brandName: formSettings.brandName.trim().slice(0, 60) || 'PixelScale',
        tagline: formSettings.tagline.trim().slice(0, 160),
        supportEmail: formSettings.supportEmail.trim().slice(0, 200),
        gaMeasurementId: formSettings.gaMeasurementId.trim().slice(0, 40),
        gscVerificationCode: formSettings.gscVerificationCode.trim().slice(0, 120),
        adsEnabled: Boolean(formSettings.adsEnabled),
        adsenseClientId: formSettings.adsenseClientId.trim().slice(0, 60),
        homeAdSlot: formSettings.homeAdSlot.trim().slice(0, 40),
        toolAdSlot: formSettings.toolAdSlot.trim().slice(0, 40),
        blogAdSlot: formSettings.blogAdSlot.trim().slice(0, 40),
        updatedAt: serverTimestamp(),
      });
      await refreshPublicContent();
      showToast('Site settings, analytics, and ad preferences saved.');
    } catch (err) {
      setErrorMsg('Failed to save settings. Check valid email and field lengths.');
      handleFirestoreError(err, OperationType.WRITE, 'siteSettings/general');
    }
  };

  const tabs: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'blog', label: 'Blog Posts', icon: <FileText className="w-4 h-4" /> },
    { id: 'faqs', label: 'FAQs', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'messages', label: `Messages (${messages.filter((m) => m.status === 'new').length})`, icon: <Inbox className="w-4 h-4" /> },
    { id: 'seo', label: 'SEO & Tools', icon: <Globe className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings & Ads', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <SeoHead title={`Admin Dashboard | ${settings.brandName}`} description="Admin console." noIndex />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Console Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-6">
          <div>
            <p className="text-xs text-slate-500">Admin Console / {settings.brandName}</p>
            <h1 className="text-2xl font-bold text-slate-900 mt-0.5">Dashboard</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-slate-600 font-mono truncate max-w-[220px]">{user.email}</span>
            <button
              type="button"
              onClick={handleSeedStarterData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              Sync Starter Content
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {notice && (
          <div role="status" className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
            <Check className="w-4 h-4 shrink-0" />
            {notice}
          </div>
        )}
        {errorMsg && (
          <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-2 mb-6 border-b border-slate-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading live Firestore records...
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Page Views', val: analyticsSummary.pageViews },
                    { label: 'Image Uploads', val: analyticsSummary.uploads },
                    { label: 'Resizes Completed', val: analyticsSummary.resizes },
                    { label: 'Downloads', val: analyticsSummary.downloads },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-5">
                      <p className="text-xs text-slate-500">{stat.label}</p>
                      <p className="font-mono text-2xl font-medium text-slate-900 tabular-nums mt-1">
                        {stat.val}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="text-base font-semibold text-slate-900 mb-4">Most Active Tools</h2>
                    {analyticsSummary.topTools.length === 0 ? (
                      <p className="text-sm text-slate-500 py-10 text-center">
                        No usage events recorded yet. Events appear automatically as visitors use the image tools.
                      </p>
                    ) : (
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={analyticsSummary.topTools}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="tool" tick={{ fontSize: 11, fill: '#475569' }} />
                            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                            <Tooltip />
                            <Bar dataKey="count" fill="#2563EB" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
                    <h2 className="text-base font-semibold text-slate-900">Device Breakdown</h2>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">Desktop</span>
                        <span className="font-mono tabular-nums text-slate-900">{analyticsSummary.desktop}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Tablet</span>
                        <span className="font-mono tabular-nums text-slate-900">{analyticsSummary.tablet}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Mobile</span>
                        <span className="font-mono tabular-nums text-slate-900">{analyticsSummary.mobile}</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                      <p>Published blog posts: <strong className="text-slate-900 tabular-nums">{posts.filter((p) => p.published).length}</strong></p>
                      <p>Active FAQs: <strong className="text-slate-900 tabular-nums">{faqs.filter((f) => f.visible).length}</strong></p>
                      <p>Unread messages: <strong className="text-slate-900 tabular-nums">{messages.filter((m) => m.status === 'new').length}</strong></p>
                      <p>GA4 Measurement ID: <strong className="font-mono text-slate-900">{settings.gaMeasurementId || 'Not set'}</strong></p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* BLOG POSTS TAB */}
            {activeTab === 'blog' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form onSubmit={handleSavePost} className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-slate-900">
                      {editingPostId ? 'Edit Article' : 'New Blog Article'}
                    </h2>
                    {editingPostId && (
                      <button
                        type="button"
                        onClick={() => setEditingPostId(null)}
                        className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                      >
                        Cancel edit
                      </button>
                    )}
                  </div>

                  <input
                    required
                    placeholder="Article title"
                    value={postForm.title}
                    onChange={(e) => {
                      const t = e.target.value;
                      setPostForm((prev) => ({
                        ...prev,
                        title: t,
                        slug: editingPostId
                          ? prev.slug
                          : t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="url-slug"
                    value={postForm.slug}
                    onChange={(e) => setPostForm((p) => ({ ...p, slug: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={postForm.category}
                      onChange={(e) => setPostForm((p) => ({ ...p, category: e.target.value as BlogCategory }))}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      {(['Resizing', 'Compression', 'Formats', 'SEO & Speed', 'Tutorials'] as BlogCategory[]).map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={postForm.readTimeMinutes}
                      onChange={(e) => setPostForm((p) => ({ ...p, readTimeMinutes: Number(e.target.value) }))}
                      placeholder="Read min"
                      className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                    />
                  </div>
                  <input
                    placeholder="Cover image URL (/src/assets/... or https://...)"
                    value={postForm.coverImage}
                    onChange={(e) => setPostForm((p) => ({ ...p, coverImage: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="Image alt text"
                    value={postForm.altText}
                    onChange={(e) => setPostForm((p) => ({ ...p, altText: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Short excerpt"
                    value={postForm.excerpt}
                    onChange={(e) => setPostForm((p) => ({ ...p, excerpt: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={6}
                    required
                    placeholder="Article body (supports ## headings, **bold**, and - bullet lines)"
                    value={postForm.content}
                    onChange={(e) => setPostForm((p) => ({ ...p, content: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="SEO Meta Title"
                    value={postForm.metaTitle}
                    onChange={(e) => setPostForm((p) => ({ ...p, metaTitle: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="SEO Meta Description"
                    value={postForm.metaDescription}
                    onChange={(e) => setPostForm((p) => ({ ...p, metaDescription: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={postForm.published}
                      onChange={(e) => setPostForm((p) => ({ ...p, published: e.target.checked }))}
                      className="accent-blue-600"
                    />
                    Published
                  </label>
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {editingPostId ? 'Update Article' : 'Publish Article'}
                  </button>
                </form>

                <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="text-base font-semibold text-slate-900">Firestore Articles ({posts.length})</h2>
                    <Link to="/blog" className="text-xs text-blue-600 hover:underline">View public blog</Link>
                  </div>
                  {posts.length === 0 ? (
                    <p className="p-8 text-sm text-slate-500 text-center">
                      No articles in Firestore yet. Click &ldquo;Sync Starter Content&rdquo; above or create your first article.
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {posts.map((p) => (
                        <li key={p.id} className="p-4 flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-xs text-slate-500">
                              {p.category} · {p.published ? 'Published' : 'Draft'}
                            </p>
                            <p className="text-sm font-semibold text-slate-900 truncate">{p.title}</p>
                            <p className="text-xs font-mono text-slate-500 truncate">/blog/{p.slug}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPostId(p.id);
                                setPostForm({
                                  title: p.title,
                                  slug: p.slug,
                                  excerpt: p.excerpt,
                                  content: p.content,
                                  category: p.category,
                                  coverImage: p.coverImage,
                                  altText: p.altText,
                                  authorName: p.authorName,
                                  readTimeMinutes: p.readTimeMinutes,
                                  metaTitle: p.metaTitle,
                                  metaDescription: p.metaDescription,
                                  published: p.published,
                                });
                              }}
                              className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${p.title}`}
                              onClick={() => void handleDeletePost(p.id)}
                              className="p-1.5 text-slate-500 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* FAQs TAB */}
            {activeTab === 'faqs' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form onSubmit={handleSaveFaq} className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    {editingFaqId ? 'Edit FAQ' : 'Add FAQ Item'}
                  </h2>
                  <input
                    required
                    placeholder="Question"
                    value={faqForm.question}
                    onChange={(e) => setFaqForm((p) => ({ ...p, question: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    rows={4}
                    placeholder="Answer"
                    value={faqForm.answer}
                    onChange={(e) => setFaqForm((p) => ({ ...p, answer: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={faqForm.category}
                      onChange={(e) => setFaqForm((p) => ({ ...p, category: e.target.value as FaqCategory }))}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      {(['General', 'Privacy', 'Formats', 'Performance', 'Bulk Tools'] as FaqCategory[]).map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={0}
                      max={1000}
                      value={faqForm.order}
                      onChange={(e) => setFaqForm((p) => ({ ...p, order: Number(e.target.value) }))}
                      placeholder="Order"
                      className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={faqForm.visible}
                      onChange={(e) => setFaqForm((p) => ({ ...p, visible: e.target.checked }))}
                      className="accent-blue-600"
                    />
                    Visible on public FAQ page
                  </label>
                  <button
                    type="submit"
                    className="w-full px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 cursor-pointer"
                  >
                    {editingFaqId ? 'Update FAQ' : 'Add FAQ'}
                  </button>
                </form>

                <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200">
                    <h2 className="text-base font-semibold text-slate-900">Firestore FAQs ({faqs.length})</h2>
                  </div>
                  {faqs.length === 0 ? (
                    <p className="p-8 text-sm text-slate-500 text-center">No FAQs saved yet.</p>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {faqs.map((f) => (
                        <li key={f.id} className="p-4 flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-xs text-slate-500">
                              #{f.order} · {f.category} · {f.visible ? 'Visible' : 'Hidden'}
                            </p>
                            <p className="text-sm font-semibold text-slate-900">{f.question}</p>
                            <p className="text-xs text-slate-600 mt-1 line-clamp-2">{f.answer}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingFaqId(f.id);
                                setFaqForm({
                                  question: f.question,
                                  answer: f.answer,
                                  category: f.category,
                                  order: f.order,
                                  visible: f.visible,
                                });
                              }}
                              className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete FAQ ${f.question}`}
                              onClick={() => void handleDeleteFaq(f.id)}
                              className="p-1.5 text-slate-500 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* MESSAGES TAB */}
            {activeTab === 'messages' && (
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200">
                  <h2 className="text-base font-semibold text-slate-900">Contact Form Submissions ({messages.length})</h2>
                </div>
                {messages.length === 0 ? (
                  <p className="p-10 text-sm text-slate-500 text-center">No contact submissions yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {messages.map((m) => (
                      <li key={m.id} className="p-5 space-y-2">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs text-slate-500">
                              {m.status.toUpperCase()} · {m.name} ({m.email})
                            </p>
                            <h3 className="text-base font-semibold text-slate-900 mt-0.5">{m.subject}</h3>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={m.status}
                              aria-label={`Update status for ${m.subject}`}
                              onChange={(e) => void handleUpdateMessageStatus(m.id, e.target.value as ContactStatus)}
                              className="rounded-md border border-slate-300 px-2.5 py-1 text-xs bg-white"
                            >
                              <option value="new">New</option>
                              <option value="read">Read</option>
                              <option value="replied">Replied</option>
                              <option value="archived">Archived</option>
                            </select>
                            <button
                              type="button"
                              aria-label={`Delete message ${m.subject}`}
                              onClick={() => void handleDeleteMessage(m.id)}
                              className="p-1.5 text-slate-500 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{m.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* SEO & TOOLS TAB */}
            {activeTab === 'seo' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">Tool Configuration & SEO Metadata</h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Customize titles, meta descriptions, and enable or pause individual tool pages.
                    </p>
                  </div>
                  <div className="flex gap-3 text-xs">
                    <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                      Open sitemap.xml
                    </a>
                    <a href="/robots.txt" target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                      Open robots.txt
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {metaList.map((item, idx) => {
                    const toolLabel = ALL_TOOLS.find((t) => t.id === item.id)?.name || item.path;
                    return (
                      <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{toolLabel}</p>
                            <p className="font-mono text-xs text-slate-500">{item.path}</p>
                          </div>
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={item.enabled}
                              onChange={(e) => {
                                const next = [...metaList];
                                next[idx] = { ...item, enabled: e.target.checked };
                                setMetaList(next);
                              }}
                              className="accent-blue-600"
                            />
                            Enabled
                          </label>
                        </div>
                        <input
                          value={item.title}
                          onChange={(e) => {
                            const next = [...metaList];
                            next[idx] = { ...item, title: e.target.value };
                            setMetaList(next);
                          }}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                          aria-label={`SEO title for ${toolLabel}`}
                        />
                        <textarea
                          rows={2}
                          value={item.description}
                          onChange={(e) => {
                            const next = [...metaList];
                            next[idx] = { ...item, description: e.target.value };
                            setMetaList(next);
                          }}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                          aria-label={`SEO description for ${toolLabel}`}
                        />
                        <button
                          type="button"
                          onClick={() => void handleSaveMeta(item)}
                          className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
                        >
                          Save Metadata
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SETTINGS & ADS TAB */}
            {activeTab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
                <div className="space-y-4">
                  <h2 className="text-base font-semibold text-slate-900">Brand & Contact</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="s-brand" className="block text-xs text-slate-600 mb-1">Brand Name</label>
                      <input
                        id="s-brand"
                        value={formSettings.brandName}
                        onChange={(e) => setFormSettings((p) => ({ ...p, brandName: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="s-email" className="block text-xs text-slate-600 mb-1">Support Email</label>
                      <input
                        id="s-email"
                        type="email"
                        value={formSettings.supportEmail}
                        onChange={(e) => setFormSettings((p) => ({ ...p, supportEmail: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="s-tagline" className="block text-xs text-slate-600 mb-1">Footer Tagline</label>
                    <input
                      id="s-tagline"
                      value={formSettings.tagline}
                      onChange={(e) => setFormSettings((p) => ({ ...p, tagline: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-200 space-y-4">
                  <h2 className="text-base font-semibold text-slate-900">Google Analytics 4 & Search Console</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="s-ga4" className="block text-xs text-slate-600 mb-1">GA4 Measurement ID</label>
                      <input
                        id="s-ga4"
                        placeholder="G-XXXXXXXXXX"
                        value={formSettings.gaMeasurementId}
                        onChange={(e) => setFormSettings((p) => ({ ...p, gaMeasurementId: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="s-gsc" className="block text-xs text-slate-600 mb-1">Search Console Verification Token</label>
                      <input
                        id="s-gsc"
                        placeholder="google-site-verification content"
                        value={formSettings.gscVerificationCode}
                        onChange={(e) => setFormSettings((p) => ({ ...p, gscVerificationCode: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-slate-900">Google AdSense Placement Controls</h2>
                    <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formSettings.adsEnabled}
                        onChange={(e) => setFormSettings((p) => ({ ...p, adsEnabled: e.target.checked }))}
                        className="accent-blue-600"
                      />
                      Enable ad slots
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="s-ads-client" className="block text-xs text-slate-600 mb-1">AdSense Client ID</label>
                      <input
                        id="s-ads-client"
                        placeholder="ca-pub-XXXXXXXXXXXXXXXX"
                        value={formSettings.adsenseClientId}
                        onChange={(e) => setFormSettings((p) => ({ ...p, adsenseClientId: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="s-ads-home" className="block text-xs text-slate-600 mb-1">Homepage Ad Slot ID</label>
                      <input
                        id="s-ads-home"
                        placeholder="1234567890"
                        value={formSettings.homeAdSlot}
                        onChange={(e) => setFormSettings((p) => ({ ...p, homeAdSlot: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="s-ads-tool" className="block text-xs text-slate-600 mb-1">Tool Pages Ad Slot ID</label>
                      <input
                        id="s-ads-tool"
                        placeholder="1234567890"
                        value={formSettings.toolAdSlot}
                        onChange={(e) => setFormSettings((p) => ({ ...p, toolAdSlot: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="s-ads-blog" className="block text-xs text-slate-600 mb-1">Blog Pages Ad Slot ID</label>
                      <input
                        id="s-ads-blog"
                        placeholder="1234567890"
                        value={formSettings.blogAdSlot}
                        onChange={(e) => setFormSettings((p) => ({ ...p, blogAdSlot: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 cursor-pointer"
                >
                  Save Settings
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
