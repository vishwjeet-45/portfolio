import { createContext, useContext, useEffect, useState } from 'react';
import { defaultContent } from '../defaultContent';
import { resolveContent } from '../contentSync';
import { getDocument } from '../firestoreRest';
import { fetchApprovedTestimonials, withTestimonials } from '../testimonials';

export const ContentContext = createContext({ content: defaultContent, loading: true });

// The prerendered HTML embeds the content it was built with, so the first
// client render matches the static markup and nothing jumps while Firestore
// loads the latest version.
function initialContent() {
  if (typeof window !== 'undefined' && window.__INITIAL_CONTENT__) return window.__INITIAL_CONTENT__;
  return defaultContent;
}

export function ContentProvider({ children }) {
  const [content, setContent] = useState(initialContent);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // REST read instead of the Firestore SDK — keeps the SDK off the first load.
    // Approved testimonials come from their own collection (see testimonials.js).
    Promise.allSettled([getDocument('site/content'), fetchApprovedTestimonials()])
      .then(([saved, testimonials]) => {
        if (cancelled) return;
        // If Firestore isn't reachable/configured, keep what we already show.
        setContent((prev) =>
          withTestimonials(
            saved.status === 'fulfilled' ? resolveContent(saved.value) : prev,
            testimonials.status === 'fulfilled' ? testimonials.value : prev.testimonials?.items || []
          )
        );
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  return <ContentContext.Provider value={{ content, loading }}>{children}</ContentContext.Provider>;
}

export function useContent() {
  return useContext(ContentContext);
}
