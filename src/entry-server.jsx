// Build-time renderer used by scripts/prerender.mjs to turn routes into
// static HTML, so search engines and social previews get real content
// without running JavaScript. The browser then renders the live app on top.
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { ContentContext } from './context/ContentContext';

export { resolveContent } from './contentSync';
export * as seo from './seo';

export function render(url, content) {
  return renderToString(
    <StaticRouter location={url}>
      <ContentContext.Provider value={{ content, loading: false }}>
        <App />
      </ContentContext.Provider>
    </StaticRouter>
  );
}
