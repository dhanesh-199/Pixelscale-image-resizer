import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { AdSlot } from '../components/AdSlot';
import { useAppContext } from '../context/AppContext';

function renderSafeParagraphText(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function ArticleBody({ content }: { content: string }) {
  const blocks = content.split(/\n\n+/);
  return (
    <div className="space-y-5 text-base text-slate-700 leading-relaxed">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={idx} className="text-2xl font-bold text-slate-900 pt-4 tracking-tight">
              {trimmed.slice(3)}
            </h2>
          );
        }
        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={idx} className="text-xl font-semibold text-slate-900 pt-2">
              {trimmed.slice(4)}
            </h3>
          );
        }
        const lines = trimmed.split('\n');
        if (lines.every((l) => l.trim().startsWith('- '))) {
          return (
            <ul key={idx} className="list-disc pl-6 space-y-2">
              {lines.map((l, i) => (
                <li key={i}>{renderSafeParagraphText(l.trim().slice(2))}</li>
              ))}
            </ul>
          );
        }
        return <p key={idx}>{renderSafeParagraphText(trimmed)}</p>;
      })}
    </div>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const { blogPosts, settings } = useAppContext();
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <SeoHead title={`Article Not Found | ${settings.brandName}`} description="The requested article could not be found." noIndex />
        <h1 className="text-2xl font-bold text-slate-900 mb-3">Article not found</h1>
        <p className="text-sm text-slate-600 mb-6">It may have been moved or unpublished.</p>
        <Link to="/blog" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">
          <ArrowLeft className="w-4 h-4" />
          Back to Blog
        </Link>
      </div>
    );
  }

  const related = blogPosts.filter((p) => p.id !== post.id).slice(0, 3);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: post.title,
        description: post.metaDescription,
        author: { '@type': 'Organization', name: post.authorName },
        publisher: { '@type': 'Organization', name: settings.brandName },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${origin}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: `${origin}/blog/${post.slug}` },
        ],
      },
    ],
  };

  return (
    <article className="bg-white">
      <SeoHead
        title={post.metaTitle}
        description={post.metaDescription}
        path={`/blog/${post.slug}`}
        jsonLd={jsonLd}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-6">
          <Link to="/" className="hover:text-blue-600">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <Link to="/blog" className="hover:text-blue-600">Blog</Link>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-slate-900 truncate max-w-[200px]">{post.title}</span>
        </nav>

        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
            <span>{post.category}</span>
            <span aria-hidden="true">·</span>
            <span>{post.authorName}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{post.readTimeMinutes} min read</span>
            {post.createdAt && (
              <>
                <span aria-hidden="true">·</span>
                <span>{post.createdAt.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
              </>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight mb-4">
            {post.title}
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">{post.excerpt}</p>
        </header>

        <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/10] mb-10">
          <img
            src={post.coverImage}
            alt={post.altText}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <ArticleBody content={post.content} />

        <div className="mt-12 rounded-xl border border-blue-100 bg-blue-50/60 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-slate-900">Try these techniques immediately</p>
            <p className="text-sm text-slate-600 mt-0.5">Resize, compress, and inspect WEBP vs JPG output inside your browser.</p>
          </div>
          <Link
            to="/image-resizer"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            Open Image Resizer
          </Link>
        </div>

        <div className="mt-10">
          <AdSlot placement="blog" />
        </div>
      </div>

      {related.length > 0 && (
        <section className="border-t border-slate-200 bg-slate-50 py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Related articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/blog/${item.slug}`}
                  className="group rounded-xl border border-slate-200 bg-white overflow-hidden hover:border-blue-300 transition-colors"
                >
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img
                      src={item.coverImage}
                      alt={item.altText}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-slate-500 mb-1">{item.category}</p>
                    <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-600 leading-snug">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
