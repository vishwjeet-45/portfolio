import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, ChevronRight, Clock, FileText } from 'lucide-react';
import Header from '../Header';
import Footer from '../Footer';
import useSeo from '../../hooks/useSeo';
import usePageView from '../../hooks/usePageView';
import { useInitialBlog } from '../../context/BlogContext';
import { fetchPostSummaries, formatDate } from '../../blog';
import { blogListMeta, blogPath, optimizedImage } from '../../seo';

export function PostMeta({ post, className = '' }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-text-dim ${className}`}>
      {post.publishedAt && (
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays size={14} aria-hidden="true" />
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        </span>
      )}
      {post.readMinutes > 0 && (
        <span className="inline-flex items-center gap-1.5">
          <Clock size={14} aria-hidden="true" /> {post.readMinutes} min read
        </span>
      )}
    </p>
  );
}

function PostCard({ post }) {
  return (
    <article className="group relative glass glass-hover rounded-2xl overflow-hidden flex flex-col">
      <div className="aspect-[16/9] overflow-hidden border-b border-white/10 bg-bg-raised">
        {post.coverImage ? (
          <img
            src={optimizedImage(post.coverImage, 640)}
            alt={post.coverAlt || post.title}
            width={640}
            height={360}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.35),transparent_60%),radial-gradient(circle_at_80%_90%,rgba(139,92,246,0.35),transparent_55%)]">
            <FileText size={48} className="text-teal" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="p-5 flex flex-col gap-3 grow">
        <PostMeta post={post} />
        <h2 className="text-[19px] font-bold leading-snug">
          <Link to={blogPath(post.slug)} className="after:absolute after:inset-0 after:content-[''] hover:text-teal transition-colors">
            {post.title}
          </Link>
        </h2>
        {post.excerpt && <p className="text-text-body text-[14.5px] leading-relaxed line-clamp-3">{post.excerpt}</p>}
        {post.tags?.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
            {post.tags.map((t) => (
              <li key={t} className="text-[11.5px] text-teal border border-teal/25 bg-teal/5 px-2 py-0.5 rounded-md">{t}</li>
            ))}
          </ul>
        )}
        <span className="mt-auto pt-3 border-t border-white/10 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-teal">
          Read article <ArrowRight size={15} aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}

export default function BlogList() {
  useSeo(blogListMeta());
  usePageView('blogList', 'blog');
  const initial = useInitialBlog();
  const [posts, setPosts] = useState(initial.posts ?? null);
  const [tag, setTag] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchPostSummaries()
      .then((p) => !cancelled && setPosts(p))
      // Keep the prebuilt list if the live fetch fails.
      .catch(() => !cancelled && setPosts((p) => p ?? []));
    return () => {
      cancelled = true;
    };
  }, []);

  const tags = [...new Set((posts || []).flatMap((p) => p.tags || []))].sort((a, b) => a.localeCompare(b));
  const shown = (posts || []).filter((p) => !tag || (p.tags || []).includes(tag));

  return (
    <div id="top" className="relative min-h-screen flex flex-col">
      <Header />
      <div className="absolute inset-x-0 top-0 h-[480px] bg-aurora pointer-events-none" aria-hidden="true" />
      <main id="main" className="relative grow max-w-[1200px] w-full mx-auto px-5 sm:px-7 pt-[110px] pb-16">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-[13.5px] text-text-dim">
            <li>
              <Link to="/" className="hover:text-teal">Home</Link>
            </li>
            <li className="flex items-center gap-1.5 min-w-0 text-text" aria-current="page">
              <ChevronRight size={14} aria-hidden="true" className="shrink-0" />
              <span className="truncate">Blog</span>
            </li>
          </ol>
        </nav>

        <h1 className="text-[clamp(32px,5vw,50px)] font-extrabold tracking-tight leading-tight">
          My <span className="text-gradient">Blog</span>
        </h1>
        <p className="mt-3 max-w-[680px] text-[17px] text-text-body leading-relaxed">
          Notes and lessons from building real products — Laravel, PHP, Vue.js, React Native, APIs and SaaS architecture.
        </p>

        {tags.length > 1 && (
          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter by tag">
            {['', ...tags].map((t) => (
              <button
                key={t || 'all'}
                type="button"
                onClick={() => setTag(t)}
                aria-pressed={tag === t}
                className={`text-[13px] px-3.5 py-1.5 rounded-full border transition-colors ${
                  tag === t ? 'bg-blue border-blue text-white font-semibold' : 'border-white/15 text-text-body hover:border-teal hover:text-teal'
                }`}
              >
                {t || 'All posts'}
              </button>
            ))}
          </div>
        )}

        <div className="mt-8">
          {posts === null ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading posts">
              {[0, 1, 2].map((i) => (
                <div key={i} className="glass rounded-2xl h-[380px] animate-pulse" />
              ))}
            </div>
          ) : shown.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          ) : (
            <div className="glass rounded-2xl p-10 text-center text-text-dim">
              No posts yet — the first article is coming soon.
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
