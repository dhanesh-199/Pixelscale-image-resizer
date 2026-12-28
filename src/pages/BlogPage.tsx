import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { AdSlot } from '../components/AdSlot';
import { useAppContext } from '../context/AppContext';
import type { BlogCategory } from '../lib/types';

const CATEGORIES: Array<'All' | BlogCategory> = [
  'All',
  'Resizing',
  'Compression',
  'Formats',
  'SEO & Speed',
  'Tutorials',
];

export function BlogPage() {
  const { blogPosts, settings } = useAppContext();
  const [category, setCategory] = useState<'All' | BlogCategory>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogPosts.filter((post) => {
      const catMatch = category === 'All' || post.category === category;
      const textMatch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [blogPosts, category, search]);

  return (
    <div className="bg-white">
      <SeoHead
        title={`Blog & Guides | ${settings.brandName}`}
        description="Practical guides on image resizing, lossless compression, WEBP conversion, social media dimensions, and Core Web Vitals."
        path="/blog"
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="max-w-2xl mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-3">
            Image Optimization Blog
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Clear technical guides on choosing the right dimensions, cutting byte weight, and speeding up websites and creator workflows.
          </p>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 pb-6 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search blog articles"
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 py-14 px-6 text-center">
            <p className="text-base font-semibold text-slate-900 mb-1">No matching articles</p>
            <p className="text-sm text-slate-600 mb-4">Try another category or clear your search query.</p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setSearch('');
              }}
              className="px-4 py-2 text-sm font-medium text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((post) => (
              <Link
                key={post.id}
                to={`/blog/${post.slug}`}
                className="group flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden hover:border-blue-300 transition-colors"
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img
                    src={post.coverImage}
                    alt={post.altText}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{post.readTimeMinutes} min read</span>
                    {post.createdAt && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{post.createdAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug mb-2">
                    {post.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 mt-auto">
                    {post.excerpt}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-12">
          <AdSlot placement="blog" />
        </div>
      </section>
    </div>
  );
}
