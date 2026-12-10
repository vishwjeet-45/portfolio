// Video links pasted in the admin (project video, intro video) → what the
// site can play. Supported:
//   YouTube  — youtu.be/ID, youtube.com/watch?v=ID, /shorts/ID, /embed/ID, /live/ID
//   Google Drive — drive.google.com/file/d/ID/…, …open?id=ID, …uc?id=ID
//                  (file must be shared as "Anyone with the link")
//   Direct file — .mp4 / .webm / .mov URLs and Cloudinary /video/upload/ URLs
// YouTube is the most reliable for muted autoplay; Drive's own player cannot
// autoplay, so Drive files are tried as a plain <video> first.

const YT_ID = /^[\w-]{11}$/;

export function parseVideo(raw) {
  const url = String(raw || '').trim();
  if (!url) return null;
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\.|^m\./, '');

  if (host === 'youtu.be') {
    const id = u.pathname.slice(1).split('/')[0];
    return YT_ID.test(id) ? { kind: 'youtube', id, vertical: false } : null;
  }
  if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'music.youtube.com') {
    const v = u.searchParams.get('v');
    if (v && YT_ID.test(v)) return { kind: 'youtube', id: v, vertical: false };
    const m = u.pathname.match(/^\/(shorts|embed|live|v)\/([\w-]{11})/);
    if (m) return { kind: 'youtube', id: m[2], vertical: m[1] === 'shorts' };
    return null;
  }
  if (host === 'drive.google.com' || host === 'docs.google.com') {
    const m = u.pathname.match(/\/file\/d\/([\w-]{10,})/);
    const id = m ? m[1] : u.searchParams.get('id');
    return id && /^[\w-]{10,}$/.test(id) ? { kind: 'drive', id } : null;
  }
  if (/\.(mp4|webm|mov|m4v)$/i.test(u.pathname) || (host === 'res.cloudinary.com' && u.pathname.includes('/video/upload/'))) {
    return u.protocol === 'https:' ? { kind: 'file', src: url } : null;
  }
  return null;
}

export const videoLabel = (v) => ({ youtube: v?.vertical ? 'YouTube Short' : 'YouTube video', drive: 'Google Drive video', file: 'Video file' })[v?.kind] || '';

// Muted, looping, no controls — the silent preview that replaces a photo.
// Muted (+ playsinline) is what lets browsers autoplay without a click.
export function youtubeBackground(id) {
  // enablejsapi lets the page hear when it is actually playing.
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&disablekb=1&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&enablejsapi=1`;
}

// Full player. `withSound` only when opened by a click (browsers block
// autoplay with sound otherwise).
export function youtubePlayer(id, { withSound = false } = {}) {
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=${withSound ? 0 : 1}&playsinline=1&rel=0&modestbranding=1`;
}

export const driveFile = (id) => `https://drive.google.com/uc?export=download&id=${id}`;
export const drivePreview = (id) => `https://drive.google.com/file/d/${id}/preview`;

// A still for cards when the project has a video but no screenshot.
export const youtubeThumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
