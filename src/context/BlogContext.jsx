import { createContext, useContext } from 'react';

// Blog data baked into a prerendered page: { posts } on /blog and { post } on
// /blog/<slug>. The build renders with this context; in the browser the same
// data comes from window.__INITIAL_BLOG__, so the first render matches the
// static HTML while the latest data loads.
export const BlogContext = createContext(null);

export function useInitialBlog() {
  const fromBuild = useContext(BlogContext);
  if (fromBuild) return fromBuild;
  if (typeof window !== 'undefined' && window.__INITIAL_BLOG__) return window.__INITIAL_BLOG__;
  return {};
}
