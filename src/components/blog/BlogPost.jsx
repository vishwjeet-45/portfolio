import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import Header from '../Header';
import Footer from '../Footer';
import NotFound from '../NotFound';
import ShareButton from '../ShareButton';
import Markdown from './Markdown';
import { PostMeta } from './BlogList';
import useSeo from '../../hooks/useSeo';
import usePageView from '../../hooks/usePageView';
import { useInitialBlog } from '../../context/BlogContext';
import { fetchPost } from '../../blog';
import { blogPath, blogPostMeta, optimizedImage } from '../../seo';

function PostSeo({ post }) {
  useSeo(blogPostMeta(post));
  return null;
}

export default function BlogPost() {
  const { slug } = useParams();
  const initial = useInitialBlog();
  const prebuilt = initial.post?.slug === slug ? initial.post : null;
  // undefined = loading, null = not found
  const [post, setPost] = useState(prebuilt ?? undefined);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    let cancelled = false;
    if (!prebuilt) setPost(undefined);
    // Always fetch, so edits made after the last deploy show up.
    fetchPost(slug)
      .then((p) => !cancelled && setPost(p))
      .catch(() => !cancelled && setPost((cur) => cur ?? null));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Counted once the post has loaded (drafts and missing slugs never load).
  usePageView('blog', post?.slug ?? null);

  if (post === null) return <NotFound />;

  return (
    <div id="top" className="relative min-h-screen flex flex-col">
      <Header />
      <div className="absolute inset-x-0 top-0 h-[480px] bg-aurora pointer-events-none" aria-hidden="true" />
      <main id="main" className="relative grow w-full max-w-[820px] mx-auto px-5 sm:px-7 pt-[110px] pb-16">
        {post === undefined ? (
          <div aria-busy="true" aria-label="Loading article" className="flex flex-col gap-4 animate-pulse">
            <div className="h-4 w-40 rounded bg-white/10" />
            <div className="h-12 w-full rounded bg-white/10" />
            <div className="h-72 w-full rounded-2xl bg-white/10 mt-4" />
          </div>
        ) : (
          <article>
            <PostSeo post={post} />
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex flex-wrap items-center gap-1.5 text-[13.5px] text-text-dim">
                <li>
                  <Link to="/" className="hover:text-teal">Home</Link>
                </li>
                <li className="flex items-center gap-1.5">
                  <ChevronRight size={14} aria-hidden="true" className="shrink-0" />
                  <Link to="/blog" className="hover:text-teal">Blog</Link>
                </li>
                <li className="flex items-center gap-1.5 min-w-0 text-text" aria-current="page">
                  <ChevronRight size={14} aria-hidden="true" className="shrink-0" />
                  <span className="line-clamp-1">{post.title}</span>
                </li>
              </ol>
            </nav>

            <header className="mb-8">
              {post.tags?.length > 0 && (
                <ul className="flex flex-wrap gap-1.5 mb-4" aria-label="Tags">
                  {post.tags.map((t) => (
                    <li key={t} className="text-[12px] text-teal border border-teal/25 bg-teal/5 px-2.5 py-0.5 rounded-md">{t}</li>
                  ))}
                </ul>
              )}
              <h1 className="text-[clamp(28px,5vw,44px)] font-extrabold tracking-tight leading-tight">{post.title}</h1>
              {post.excerpt && <p className="mt-4 text-[18px] text-text-body leading-relaxed">{post.excerpt}</p>}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <img src="/images/vishwjeet-kumar-about.webp" alt="Vishwjeet Kumar" width={44} height={44} className="w-11 h-11 rounded-full object-cover object-top border border-white/15" />
                  <div>
                    <p className="text-[14.5px] font-semibold text-text">Vishwjeet Kumar</p>
                    <PostMeta post={post} />
                  </div>
                </div>
                <ShareButton
                  path={blogPath(post.slug)}
                  title={post.title}
                  text={`${post.title} — by Vishwjeet Kumar`}
                  label="Share this article"
                  heading="Share article"
                />
              </div>
            </header>

            {post.coverImage && (
              <img
                src={optimizedImage(post.coverImage, 1280)}
                alt={post.coverAlt || post.title}
                width={1280}
                height={720}
                fetchPriority="high"
                className="w-full h-auto rounded-2xl border border-white/10 mb-10"
              />
            )}

            <Markdown source={post.content} />

            <div className="mt-14 pt-8 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <Link to="/blog" className="btn-outline">
                <ArrowLeft size={16} aria-hidden="true" /> All articles
              </Link>
              <ShareButton
                variant="button"
                path={blogPath(post.slug)}
                title={post.title}
                text={`${post.title} — by Vishwjeet Kumar`}
                label="Share article"
                heading="Share article"
              />
            </div>
          </article>
        )}
      </main>
      <Footer />
    </div>
  );
}
