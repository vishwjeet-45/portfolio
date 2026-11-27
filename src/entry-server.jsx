// Build-time renderer used by scripts/prerender.mjs to turn routes into
// static HTML, so search engines and social previews get real content
// without running JavaScript. The browser then renders the live app on top.
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { ContentContext } from './context/ContentContext';
import { BlogContext } from './context/BlogContext';

export { resolveContent } from './contentSync';
export * as seo from './seo';
export { fetchPostSummaries, fetchPost } from './blog';

// blog: { posts } for /blog, { post } for /blog/<slug>
export function render(url, content, blog = {}) {
  return renderToString(
    <StaticRouter location={url}>
      <ContentContext.Provider value={{ content, loading: false }}>
        <BlogContext.Provider value={blog}>
          <App />
        </BlogContext.Provider>
      </ContentContext.Provider>
    </StaticRouter>
  );
}
