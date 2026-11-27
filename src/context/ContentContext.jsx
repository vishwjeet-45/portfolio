import { createContext, useContext, useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore/lite';
import { db } from '../firebase';
import { defaultContent } from '../defaultContent';
import { resolveContent } from '../contentSync';

export const contentDocRef = () => doc(db, 'site', 'content');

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
    getDoc(contentDocRef())
      .then((snap) => {
        if (!cancelled) setContent(resolveContent(snap.exists() ? snap.data() : null));
      })
      // If Firestore isn't reachable/configured, keep what we already show.
      .catch(() => {})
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
