import { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';

// Renders the chatbot's markdown-lite replies safely (no innerHTML):
// paragraphs, "- " bullet lists, **bold** and [label](url) links.
const SAFE_HREF = /^(https?:\/\/|mailto:|tel:|\/|#)/i;

function Inline({ text, onInternal }) {
  const parts = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(<Fragment key={i++}>{text.slice(last, m.index)}</Fragment>);
    if (m[1]) parts.push(<b key={i++} className="font-bold text-text">{m[1]}</b>);
    else if (SAFE_HREF.test(m[3])) {
      const href = m[3];
      const internal = href.startsWith('/') && !/\.(pdf|png|jpe?g|webp)$/i.test(href) && !href.startsWith('/demos/');
      parts.push(
        <a
          key={i++}
          href={href}
          className="text-teal underline underline-offset-2 hover:text-text break-words"
          {...(internal
            ? { onClick: (e) => (e.preventDefault(), onInternal(href)) }
            : href.startsWith('/') || /^(mailto|tel):/i.test(href)
              ? {}
              : { target: '_blank', rel: 'noopener noreferrer' })}
        >
          {m[2]}
        </a>
      );
    } else parts.push(<Fragment key={i++}>{m[2]}</Fragment>);
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(<Fragment key={i++}>{text.slice(last)}</Fragment>);
  return parts;
}

export default function RichText({ text, onNavigate }) {
  const navigate = useNavigate();
  const go = (href) => {
    onNavigate?.();
    navigate(href);
  };
  const blocks = [];
  let bullets = null;
  String(text || '')
    .split('\n')
    .forEach((line) => {
      const b = line.match(/^\s*[-*•]\s+(.*)$/) || line.match(/^\s*\d+[.)]\s+(.*)$/);
      if (b) {
        if (!bullets) blocks.push((bullets = { list: [] }));
        bullets.list.push(b[1]);
      } else {
        bullets = null;
        const t = line.replace(/^#+\s*/, '').trim();
        if (t) blocks.push({ p: t });
      }
    });
  return (
    <div className="space-y-2">
      {blocks.map((blk, i) =>
        blk.list ? (
          <ul key={i} className="list-disc pl-5 space-y-1 marker:text-teal">
            {blk.list.map((li, j) => (
              <li key={j}>
                <Inline text={li} onInternal={go} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            <Inline text={blk.p} onInternal={go} />
          </p>
        )
      )}
    </div>
  );
}
