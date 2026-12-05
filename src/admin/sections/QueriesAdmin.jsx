import { useEffect, useState } from 'react';
import { collection, deleteDoc, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore';
import { AlertTriangle, Inbox, Mail, MailCheck, MailWarning, Trash2 } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';
import { adminDb } from '../adminDb';

// Queries sent from the website's contact form. /api/contact saves each one
// as a document in the admin-only `private` collection (kind: 'query') before
// emailing it, so nothing is lost even if the email fails.
const when = (ts) => (ts?.toDate ? ts.toDate().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '');

export default function QueriesAdmin() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const q = query(collection(adminDb, 'private'), where('kind', '==', 'query'));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setItems(list);
      },
      () => setError('Queries load nahi ho payi.')
    );
  }, []);

  async function setStatus(item, status) {
    try {
      await updateDoc(doc(adminDb, 'private', item.id), { status });
    } catch {
      setError('Update fail hua.');
    }
  }

  async function remove(item) {
    if (!window.confirm(`${item.name} ki query delete karni hai?`)) return;
    try {
      await deleteDoc(doc(adminDb, 'private', item.id));
    } catch {
      setError('Delete fail hua.');
    }
  }

  const unread = (items || []).filter((i) => i.status === 'new').length;

  return (
    <div>
      <h2 className="text-lg font-bold text-text mb-1 flex items-center gap-2">
        <Inbox size={18} className="text-amber" /> Queries {unread > 0 && <span className="text-xs font-mono bg-amber text-bg rounded px-1.5 py-0.5">{unread} new</span>}
      </h2>
      <p className="text-xs text-text-dim mb-5">Website ke contact form se aayi saari queries. Har query email par bhi jaati hai (Email / SMTP tab).</p>
      {error && (
        <div className="mb-4 flex items-center gap-2 text-sm text-red-400">
          <AlertTriangle size={15} /> {error}
        </div>
      )}

      {items === null ? (
        <p className="text-text-dim text-sm font-mono">Loading…</p>
      ) : items.length === 0 ? (
        <div className="border border-dashed border-line rounded-lg p-8 text-center text-sm text-text-dim">Abhi tak koi query nahi aayi.</div>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((q) => {
            const wa = q.phone && q.phone.replace(/\D/g, '').length >= 8 ? `https://wa.me/${q.phone.replace(/\D/g, '')}` : null;
            return (
              <li key={q.id} className={`border rounded-lg p-4 bg-bg ${q.status === 'new' ? 'border-amber/60' : 'border-line'}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-text">
                      {q.name} {q.status === 'new' && <span className="ml-1 text-[10px] font-mono bg-amber/20 text-amber rounded px-1.5 py-0.5">NEW</span>}
                    </p>
                    <p className="text-xs text-text-dim font-mono break-all">
                      {q.email}
                      {q.phone ? ` · ${q.phone}` : ''}
                    </p>
                  </div>
                  <div className="text-right text-[11px] font-mono text-text-dim">
                    <div>{when(q.createdAt)}</div>
                    <div className={`inline-flex items-center gap-1 ${q.mailed ? 'text-teal' : 'text-red-400'}`} title={q.mailError || ''}>
                      {q.mailed ? <MailCheck size={12} /> : <MailWarning size={12} />} {q.mailed ? 'emailed' : 'email failed'}
                    </div>
                  </div>
                </div>
                {q.subject && <p className="mt-2 text-sm font-semibold text-text">{q.subject}</p>}
                <p className="mt-1.5 text-sm text-text-body whitespace-pre-wrap break-words">{q.message}</p>
                {!q.mailed && q.mailError && <p className="mt-2 text-[11px] text-red-400 font-mono break-words">Email error: {q.mailError}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-mono">
                  <a
                    href={`mailto:${q.email}?subject=${encodeURIComponent(`Re: ${q.subject || 'your query'}`)}`}
                    onClick={() => q.status === 'new' && setStatus(q, 'read')}
                    className="inline-flex items-center gap-1 text-teal hover:underline"
                  >
                    <Mail size={13} /> Reply by email
                  </a>
                  {wa && (
                    <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#25D366] hover:underline">
                      <FaWhatsapp size={13} /> WhatsApp
                    </a>
                  )}
                  <button type="button" onClick={() => setStatus(q, q.status === 'new' ? 'read' : 'new')} className="text-text-dim hover:text-amber">
                    Mark as {q.status === 'new' ? 'read' : 'unread'}
                  </button>
                  <button type="button" onClick={() => remove(q)} className="ml-auto inline-flex items-center gap-1 text-red-400 hover:text-red-300">
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
