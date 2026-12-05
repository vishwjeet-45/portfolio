// Turns the Admin → Resume data into an ATS-friendly PDF, in the browser.
// One column, real selectable text, standard headings, embedded Arial-like
// font (Liberation Sans) — same look as the resume made in Dec 2026.
// @react-pdf/renderer is loaded only when a PDF is actually generated.

const BLUE = '#1d4ed8';
const TEXT = '#111111';

let libPromise;
function loadLib() {
  libPromise ||= import('@react-pdf/renderer').then((lib) => {
    const src = (f) => `${window.location.origin}/fonts/resume/LiberationSans-${f}.ttf`;
    lib.Font.register({
      family: 'Resume',
      fonts: [
        { src: src('Regular') },
        { src: src('Bold'), fontWeight: 'bold' },
        { src: src('Italic'), fontStyle: 'italic' },
      ],
    });
    // Never split words ("database-per-tenant" must stay whole for ATS).
    lib.Font.registerHyphenationCallback((word) => [word]);
    return lib;
  });
  return libPromise;
}

// Links: emails and web addresses on common domains (not "Vue.js").
const LINK_RE = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+)|((?:https?:\/\/)?(?:[\w-]+\.)+(?:com|in|org|net|io|dev|co|app|me|ai|tech|info|xyz)(?:\/[^\s|,]*)?)/gi;

function linkify(text, Link, linkStyle) {
  const out = [];
  let last = 0;
  for (const m of String(text).matchAll(LINK_RE)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const href = m[1] ? `mailto:${m[1]}` : /^https?:/i.test(m[2]) ? m[2] : `https://${m[2]}`;
    out.push(
      <Link key={m.index} src={href} style={linkStyle}>
        {m[0]}
      </Link>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const filled = (s) => String(s ?? '').trim() !== '';

function ResumeDocument({ data, lib }) {
  const { Document, Page, Text, View, Link, StyleSheet } = lib;
  const s = StyleSheet.create({
    page: { paddingTop: 37, paddingBottom: 37, paddingHorizontal: 42.5, fontFamily: 'Resume', fontSize: 10, lineHeight: 1.38, color: TEXT },
    name: { fontSize: 21, lineHeight: 1.2, fontWeight: 'bold', textAlign: 'center', letterSpacing: 0.5 },
    headline: { fontSize: 11, lineHeight: 1.3, fontWeight: 'bold', textAlign: 'center', color: BLUE, marginTop: 2, marginBottom: 4 },
    contact: { fontSize: 9.5, textAlign: 'center' },
    link: { color: TEXT, textDecoration: 'none' },
    h2: { fontSize: 11, lineHeight: 1.3, fontWeight: 'bold', color: BLUE, textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 10, marginBottom: 4, paddingBottom: 1.5, borderBottomWidth: 1.2, borderBottomColor: BLUE },
    item: { marginTop: 6 },
    role: { fontSize: 10.5, lineHeight: 1.35, fontWeight: 'bold' },
    sub: { fontStyle: 'italic' },
    tech: { fontSize: 9.5 },
    bold: { fontWeight: 'bold' },
    bulletRow: { flexDirection: 'row', marginTop: 1.5 },
    bulletDot: { width: 11, paddingLeft: 2 },
    bulletText: { flex: 1 },
    skillLine: { marginBottom: 1.5 },
  });

  const Bullet = ({ children }) => (
    <View style={s.bulletRow} wrap={false}>
      <Text style={s.bulletDot}>•</Text>
      <Text style={s.bulletText}>{children}</Text>
    </View>
  );

  // "Tech: …" style lines get a bold label; other subtitles are italic.
  function Subtitle({ text, date }) {
    const line = [text, date].filter(filled).join(' | ');
    if (!line) return null;
    const m = line.match(/^([A-Za-z][A-Za-z ]{1,18}):\s(.*)$/s);
    if (m) {
      return (
        <Text style={s.tech}>
          <Text style={s.bold}>{m[1]}:</Text> {linkify(m[2], Link, s.link)}
        </Text>
      );
    }
    return <Text style={s.sub}>{linkify(line, Link, s.link)}</Text>;
  }

  const sections = (data.sections || []).filter((sec) => !sec.hidden);

  return (
    <Document title={`${data.name || 'Resume'} - Resume`} author={data.name} subject="Resume" keywords={data.headline} creator="vishwjeet.in admin" producer="vishwjeet.in admin">
      <Page size="A4" style={s.page}>
        {filled(data.name) && <Text style={s.name}>{data.name}</Text>}
        {filled(data.headline) && <Text style={s.headline}>{data.headline}</Text>}
        {(data.contact || []).filter(filled).map((line, i) => (
          <Text key={i} style={s.contact}>
            {linkify(line, Link, s.link)}
          </Text>
        ))}

        {sections.map((sec, si) => (
          <View key={si}>
            {/* minPresenceAhead keeps a heading from sitting alone at a page bottom. */}
            <Text style={s.h2} minPresenceAhead={40}>
              {sec.title}
            </Text>

            {sec.type === 'text' &&
              String(sec.text || '')
                .split(/\n\s*\n/)
                .filter(filled)
                .map((p, i) => (
                  <Text key={i} style={i ? { marginTop: 4 } : undefined}>
                    {p.trim()}
                  </Text>
                ))}

            {sec.type === 'skills' &&
              (sec.items || [])
                .filter((it) => filled(it.label) || filled(it.value))
                .map((it, i) => (
                  <Text key={i} style={s.skillLine}>
                    {filled(it.label) && <Text style={s.bold}>{it.label}: </Text>}
                    {it.value}
                  </Text>
                ))}

            {sec.type === 'list' && (sec.items || []).filter(filled).map((it, i) => <Bullet key={i}>{it}</Bullet>)}

            {sec.type === 'entries' &&
              (sec.items || [])
                .filter((it) => filled(it.title) || filled(it.subtitle))
                .map((it, i) => (
                  <View key={i} style={s.item}>
                    <View minPresenceAhead={30}>
                      {filled(it.title) && <Text style={s.role}>{it.title}</Text>}
                      <Subtitle text={it.subtitle} date={it.date} />
                    </View>
                    {(it.bullets || []).filter(filled).map((b, bi) => (
                      <Bullet key={bi}>{b}</Bullet>
                    ))}
                  </View>
                ))}
          </View>
        ))}
      </Page>
    </Document>
  );
}

// → { blob, pages }
export async function renderResumePdf(data) {
  const lib = await loadLib();
  const blob = await lib.pdf(<ResumeDocument data={data} lib={lib} />).toBlob();
  const raw = await blob.text();
  const pages = (raw.match(/\/Type\s*\/Page(?![s\w])/g) || []).length;
  return { blob, pages };
}
