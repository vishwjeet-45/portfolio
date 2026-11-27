import { optimizedImage, slugify } from '../../seo';

// Small Markdown renderer for blog posts. It builds React elements (never raw
// HTML), so whatever is typed in the admin can't inject scripts.
//
// Supported: # / ## / ### headings, paragraphs, **bold**, *italic*, `code`,
// [links](https://…), ![images](https://…), - / 1. lists, > quotes,
// ``` code blocks ```, and --- dividers.

function safeHref(href) {
  const h = (href || '').trim();
  return /^(https?:\/\/|mailto:|\/|#)/i.test(h) ? h : null;
}

const INLINE = /(`[^`\n]+`)|(\*\*[^*\n]+?\*\*)|(!?\[[^\]\n]*\]\([^)\s]+\))|(\*[^*\s][^*\n]*?\*)|((?<!\w)_[^_\s][^_\n]*?_(?!\w))/;

function inline(text, keyPrefix = 'i') {
  const out = [];
  let rest = text;
  let n = 0;
  while (rest) {
    const m = rest.match(INLINE);
    if (!m) {
      out.push(rest);
      break;
    }
    if (m.index > 0) out.push(rest.slice(0, m.index));
    const tok = m[0];
    const key = `${keyPrefix}-${n++}`;
    if (m[1]) {
      out.push(<code key={key}>{tok.slice(1, -1)}</code>);
    } else if (m[2]) {
      out.push(<strong key={key}>{inline(tok.slice(2, -2), key)}</strong>);
    } else if (m[3]) {
      const [, bang, label, href] = tok.match(/^(!?)\[([^\]]*)\]\(([^)\s]+)\)$/);
      const url = safeHref(href);
      if (!url) out.push(label);
      else if (bang) out.push(<img key={key} src={optimizedImage(url, 900)} alt={label} loading="lazy" decoding="async" />);
      else {
        const external = /^https?:\/\//i.test(url) && !url.includes('vishwjeet.in');
        out.push(
          <a key={key} href={url} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {inline(label, key)}
          </a>
        );
      }
    } else {
      out.push(<em key={key}>{inline(tok.slice(1, -1), key)}</em>);
    }
    rest = rest.slice(m.index + tok.length);
  }
  return out;
}

// Splits text into lines with <br> between them (single newlines in a paragraph).
function withBreaks(lines, key) {
  return lines.flatMap((l, i) => (i === 0 ? inline(l, `${key}-${i}`) : [<br key={`${key}-br${i}`} />, ...inline(l, `${key}-${i}`)]));
}

export function parseBlocks(src) {
  const lines = (src || '').replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let i = 0;
  const isBlank = (l) => !l || !l.trim();
  const startsBlock = (l) => /^(#{1,4}\s|```|>\s?|[-*]\s|\d+[.)]\s|---+\s*$|!\[[^\]]*\]\([^)]+\)\s*$)/.test(l);

  while (i < lines.length) {
    const line = lines[i];
    if (isBlank(line)) {
      i++;
      continue;
    }
    let m;
    if ((m = line.match(/^```\s*([\w+-]*)/))) {
      const code = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++; // closing fence
      blocks.push({ type: 'code', lang: m[1], text: code.join('\n') });
    } else if ((m = line.match(/^(#{1,4})\s+(.*)$/))) {
      // The post title is the page's h1, so "#" and "##" both become h2.
      blocks.push({ type: 'heading', level: Math.min(4, Math.max(2, m[1].length)), text: m[2].trim() });
      i++;
    } else if (/^---+\s*$/.test(line)) {
      blocks.push({ type: 'hr' });
      i++;
    } else if ((m = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/))) {
      blocks.push({ type: 'image', alt: m[1], src: m[2] });
      i++;
    } else if (/^>\s?/.test(line)) {
      const quote = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ''));
      blocks.push({ type: 'quote', lines: quote });
    } else if (/^([-*]|\d+[.)])\s/.test(line)) {
      const ordered = /^\d/.test(line);
      const re = ordered ? /^\d+[.)]\s+/ : /^[-*]\s+/;
      const items = [];
      while (i < lines.length && re.test(lines[i])) {
        let item = lines[i++].replace(re, '');
        // Indented lines continue the previous item.
        while (i < lines.length && /^\s{2,}\S/.test(lines[i])) item += ` ${lines[i++].trim()}`;
        items.push(item);
      }
      blocks.push({ type: ordered ? 'ol' : 'ul', items });
    } else {
      const para = [];
      while (i < lines.length && !isBlank(lines[i]) && !(para.length && startsBlock(lines[i]))) para.push(lines[i++]);
      blocks.push({ type: 'p', lines: para });
    }
  }
  return blocks;
}

// Plain text of a heading (for its anchor id) — drops Markdown symbols.
const plain = (t) => t.replace(/[`*_]|!?\[([^\]]*)\]\([^)]*\)/g, '$1');

export default function Markdown({ source, className = '' }) {
  const blocks = parseBlocks(source);
  return (
    <div className={`prose-blog ${className}`}>
      {blocks.map((b, k) => {
        const key = `b${k}`;
        switch (b.type) {
          case 'heading': {
            const Tag = `h${b.level}`;
            return (
              <Tag key={key} id={slugify(plain(b.text))}>
                {inline(b.text, key)}
              </Tag>
            );
          }
          case 'code':
            return (
              <pre key={key} data-lang={b.lang || undefined}>
                <code>{b.text}</code>
              </pre>
            );
          case 'hr':
            return <hr key={key} />;
          case 'image': {
            const url = safeHref(b.src);
            if (!url) return null;
            return (
              <figure key={key}>
                <img src={optimizedImage(url, 1200)} alt={b.alt} loading="lazy" decoding="async" />
                {b.alt && <figcaption>{b.alt}</figcaption>}
              </figure>
            );
          }
          case 'quote':
            return <blockquote key={key}>{withBreaks(b.lines, key)}</blockquote>;
          case 'ul':
          case 'ol': {
            const Tag = b.type;
            return (
              <Tag key={key}>
                {b.items.map((it, j) => (
                  <li key={j}>{inline(it, `${key}-${j}`)}</li>
                ))}
              </Tag>
            );
          }
          default:
            return <p key={key}>{withBreaks(b.lines, key)}</p>;
        }
      })}
    </div>
  );
}
