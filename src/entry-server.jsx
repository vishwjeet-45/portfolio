// Build-time renderer used by scripts/prerender.mjs to turn routes into
// static HTML, so search engines and social previews get real content
// without running JavaScript. The browser then renders the live app on top.
import { prerenderToNodeStream } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { ContentContext } from './context/ContentContext';
import { BlogContext } from './context/BlogContext';

export { resolveContent } from './contentSync';
export * as seo from './seo';
export { vueSchedulerJsonLd, vueSchedulerGuideJsonLd } from './vueSchedulerContent';
export { GUIDES as vueSchedulerGuides } from './vueScheduler';
export { fetchPostSummaries, fetchPost } from './blog';
export { fetchApprovedTestimonials, withTestimonials } from './testimonials';

// blog: { posts } for /blog, { post } for /blog/<slug>
// prerender (unlike renderToString) waits for lazy-loaded pages to resolve.
export async function render(url, content, blog = {}) {
  const { prelude } = await prerenderToNodeStream(
    <StaticRouter location={url}>
      <ContentContext.Provider value={{ content, loading: false }}>
        <BlogContext.Provider value={blog}>
          <App />
        </BlogContext.Provider>
      </ContentContext.Provider>
    </StaticRouter>
  );
  let html = '';
  for await (const chunk of prelude) html += chunk;
  return html;
}
