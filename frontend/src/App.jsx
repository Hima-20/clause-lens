import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, ArrowLeft, ArrowRight, ArrowUpRight, Bell, BookOpen, Check, CheckCircle2,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Command, FileCheck2,
  FileSearch2, FileText, Filter, FolderOpen, Gauge, Leaf, LayoutDashboard, LoaderCircle,
  LockKeyhole, MessageCircle, MoreHorizontal, PanelLeftClose, Plus, Search, Send,
  ShieldCheck, Sparkles, Trash2, UploadCloud, X,
} from 'lucide-react';

const API = '/api';
const CATEGORIES = {
  termination: ['Termination', ArrowRight],
  payment: ['Payment terms', FileCheck2],
  deadline: ['Timeline', Clock3],
  confidentiality: ['Confidentiality', LockKeyhole],
  liability: ['Liability', ShieldCheck],
  disputes: ['Dispute resolution', CircleHelp],
  obligation: ['Obligation', CheckCircle2],
};
const QUESTIONS = ['What should I pay attention to?', 'How can this agreement end?', 'What are the important dates?'];
const sizeLabel = (bytes) => !bytes ? 'Example' : bytes < 1048576 ? Math.max(1, Math.round(bytes / 1024)) + ' KB' : (bytes / 1048576).toFixed(1) + ' MB';
const dateLabel = (date) => date ? new Date(date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently added';

function Badge({ children, tone = 'neutral', dot = false }) {
  return <span className={'badge badge-' + tone}>{dot && <i className="badge-dot" />}{children}</span>;
}
function Brand({ compact = false }) {
  return <a className={'brand' + (compact ? ' brand-compact' : '')} href="#overview" aria-label="ClauseLens overview"><span className="brand-mark"><i /><i /><i /></span>{!compact && <span className="brand-name">clause<span>lens</span><small>DOCUMENT INTELLIGENCE</small></span>}</a>;
}
function IconButton({ label, onClick, children }) {
  return <button className="icon-btn" type="button" aria-label={label} title={label} onClick={onClick}>{children}</button>;
}
function Sidebar({ view, navigate, docs, upload, compact, setCompact }) {
  const item = (Icon, text, key, count) => <button className={'nav-item' + (view === key ? ' active' : '')} key={key} onClick={() => navigate(key)}><Icon size={17} strokeWidth={1.8} /><span>{text}</span>{count !== undefined && <span className="nav-count">{count}</span>}</button>;
  return <aside className={'sidebar' + (compact ? ' sidebar-compact' : '')}>
    <div className="sidebar-top"><Brand compact={compact} /><IconButton label={compact ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCompact(!compact)}><PanelLeftClose size={16} /></IconButton></div>
    <button className="workspace-switcher"><span className="workspace-avatar"><Leaf size={16} /></span><span className="workspace-name">Personal workspace<small>My documents</small></span><ChevronDown size={15} /></button>
    <div className="sidebar-scroll"><p className="nav-caption">WORKSPACE</p><nav className="main-nav">{item(LayoutDashboard, 'Overview', 'overview')}{item(FolderOpen, 'My documents', 'documents', docs.length)}{item(Activity, 'Activity', 'activity')}</nav>
      <div className="sidebar-section-heading"><p className="nav-caption">RECENT FILES</p><button onClick={() => navigate('documents')}>See all</button></div><nav className="recent-nav">{docs.slice(0, 3).map((doc) => <button key={doc.id} className="recent-item" onClick={() => navigate('analysis', doc.id)}><FileText size={16} /><span>{doc.name.replace(/\.pdf$/i, '')}</span></button>)}<button className="recent-add" onClick={upload}><Plus size={15} /> Add a document</button></nav>
    </div><div className="sidebar-bottom"><div className="sidebar-note"><span className="note-icon"><Sparkles size={15} /></span><div>Thoughtful review starts here.<small>Your documents stay yours.</small></div></div><div className="sidebar-user"><span className="user-avatar">H</span><span className="user-name">My workspace<small>Personal plan</small></span><MoreHorizontal size={18} /></div></div>
  </aside>;
}
function Topbar({ title, upload, search, mode }) {
  return <header className="topbar"><div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{title}</strong></div><div className="topbar-actions"><Badge tone={mode === 'mongodb' ? 'success' : 'warm'} dot>{mode === 'mongodb' ? 'Synced' : 'Demo mode'}</Badge><button className="topbar-search" onClick={search}><Search size={15} /><span>Search anything</span><kbd><Command size={11} /> K</kbd></button><IconButton label="Notifications"><Bell size={17} /></IconButton><button className="avatar-top">H<i className="online-dot" /></button><button className="button button-primary button-sm" onClick={upload}><Plus size={15} /> New review</button></div></header>;
}
function Metric({ label, value, detail, icon: Icon, color, chart }) {
  return <article className="metric-card glass-card"><div className="metric-header"><span>{label}</span><span className={'metric-icon ' + color}><Icon size={17} /></span></div><div className="metric-value">{value}</div><div className="metric-footer"><span>{detail}</span><span className="sparkline">{chart}</span></div></article>;
}
function Donut({ count }) {
  return <div className="donut-wrap"><div className="donut" style={{ '--donut-fill': count ? '100%' : '0%' }}><div className="donut-center"><strong>{count}</strong><span>documents</span></div></div><div className="donut-legend"><div><i className="legend-dot legend-reviewed" /><strong>{count}</strong><span>Reviewed</span></div><div><i className="legend-dot legend-needs" /><strong>0</strong><span>Needs review</span></div></div></div>;
}
function DocumentRow({ doc, index, open, remove }) {
  const [menu, setMenu] = useState(false);
  return <tr><td><div className="file-cell"><span className={'file-icon file-color-' + index % 4}><FileText size={17} /></span><button className="file-name-button" onClick={() => open(doc.id)}><strong>{doc.name}</strong><span>{doc.sample ? 'Sample agreement · ' : ''}{sizeLabel(doc.file_size)} · {doc.page_count || 1} pages</span></button></div></td><td><Badge tone="success" dot>Reviewed</Badge></td><td><span className="muted-text">{dateLabel(doc.updated_at || doc.created_at)}</span></td><td><div className="row-actions"><button className="row-open" onClick={() => open(doc.id)}>Open <ArrowUpRight size={14} /></button><div className="menu-anchor"><IconButton label={'Actions for ' + doc.name} onClick={() => setMenu(!menu)}><MoreHorizontal size={17} /></IconButton>{menu && <div className="menu-pop"><button onClick={() => open(doc.id)}><FileSearch2 size={14} />Open review</button>{!doc.sample && <button className="danger-text" onClick={() => { setMenu(false); remove(doc); }}><Trash2 size={14} />Remove</button>}</div>}</div></div></td></tr>;
}
function DocumentsTable({ docs, open, remove, compact = false }) {
  return <div className={'table-shell' + (compact ? ' table-compact' : '')}><table className="documents-table"><thead><tr><th>DOCUMENT</th><th>STATUS</th><th>LAST UPDATED</th><th /></tr></thead><tbody>{docs.map((doc, index) => <DocumentRow key={doc.id} doc={doc} index={index} open={open} remove={remove} />)}</tbody></table>{!docs.length && <div className="empty-docs"><span><FolderOpen size={19} /></span><strong>Your library is ready.</strong><p>Add a PDF to begin a review.</p></div>}</div>;
}
function Spotlight({ doc, open }) {
  return <button className="spotlight-card" onClick={() => open(doc.id)}><div className="spotlight-top"><span className="spotlight-symbol"><FileText size={21} /></span><span className="spotlight-open"><ArrowUpRight size={16} /></span></div><div className="spotlight-eyebrow"><span>EXAMPLE AGREEMENT</span><Badge tone="light">{doc.page_count} pages</Badge></div><strong>{doc.name}</strong><p>A product design engagement between Northstar Studio and Fern & Field.</p><div className="spotlight-foot"><span><i className="mini-green-dot" /> Evidence-linked review</span><span>Open example <ArrowRight size={13} /></span></div><div className="spotlight-decoration" /></button>;
}
function Overview({ docs, open, upload, navigate, remove }) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => docs.filter((doc) => doc.name.toLowerCase().includes(query.toLowerCase()) && (filter === 'all' || (filter === 'sample' ? doc.sample : !doc.sample))), [docs, query, filter]);
  const sample = docs.find((doc) => doc.sample) || docs[0];
  const count = docs.filter((doc) => !doc.sample).length;
  return <div className="page-stack">
    <section className="welcome-panel glass-card"><div className="welcome-copy"><div className="eyebrow"><span className="eyebrow-stem" /> YOUR REVIEW SPACE <span className="eyebrow-date">· {new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}</span></div><h1>Good afternoon,<br /><em>let’s find the clarity.</em></h1><p>Good agreements begin with understanding. Your review space brings important details into focus.</p><div className="welcome-ctas"><button className="button button-primary" onClick={upload}><UploadCloud size={16} />Review a document <ArrowRight size={15} /></button><button className="text-action" onClick={() => sample && open(sample.id)}>Explore the example <ArrowUpRight size={14} /></button></div></div><div className="welcome-art" aria-label="Soft green abstract artwork"><div className="art-orbit art-orbit-one" /><div className="art-orbit art-orbit-two" /><div className="art-light" /><div className="art-mark"><Brand compact /></div><div className="art-caption"><span>THE DETAILS<br />ARE ALREADY THERE.</span><span>✳</span></div><div className="art-glass-chip"><Sparkles size={13} /> Made for a clearer read</div></div></section>
    <section className="metrics-grid"><Metric label="Total documents" value={String(docs.length).padStart(2, '0')} detail={count + ' in your workspace'} icon={FileText} color="mint" chart="▂▄▃▆▄▇" /><Metric label="Ready to review" value={String(count).padStart(2, '0')} detail="Evidence attached to findings" icon={FileSearch2} color="lavender" chart="▃▅▂▅▇▆" /><Metric label="Pages in library" value={String(docs.reduce((sum, doc) => sum + (doc.page_count || 0), 0)).padStart(2, '0')} detail="Across all saved agreements" icon={BookOpen} color="sand" chart="▃▄▅▃▆▇" /><Metric label="Review coverage" value={docs.length ? '100%' : '—'} detail="Each finding links to its source" icon={Gauge} color="rose" chart="▄▆▅▇▆█" /></section>
    <section className="content-grid"><div className="panel glass-card"><div className="panel-heading"><div><p className="section-kicker">PICK UP WHERE YOU LEFT OFF</p><h2>Your documents</h2></div><button className="button button-quiet button-sm" onClick={() => navigate('documents')}>View all <ArrowRight size={14} /></button></div><div className="table-toolbar"><div className="filter-tabs"><button className={filter === 'all' ? 'selected' : ''} onClick={() => setFilter('all')}>All files <span>{docs.length}</span></button><button className={filter === 'sample' ? 'selected' : ''} onClick={() => setFilter('sample')}>Example</button><button className={filter === 'uploads' ? 'selected' : ''} onClick={() => setFilter('uploads')}>My uploads</button></div><label className="table-search"><Search size={14} /><input aria-label="Search documents" placeholder="Find a document" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div><DocumentsTable docs={filtered.slice(0, 5)} open={open} remove={remove} compact /></div><div className="aside-stack"><div className="panel glass-card overview-chart-panel"><div className="panel-heading panel-heading-tight"><div><p className="section-kicker">YOUR LIBRARY</p><h2>At a glance</h2></div><IconButton label="Library overview"><MoreHorizontal size={17} /></IconButton></div><Donut count={docs.length} /><div className="chart-foot"><span><Activity size={14} /> Everything, in perspective</span><span>{docs.length} files</span></div></div>{sample && <Spotlight doc={sample} open={open} />}</div></section>
    <footer className="page-footer"><span><ShieldCheck size={14} /> Personal workspace</span><span>ClauseLens helps surface document details. Use your judgment for important decisions.</span></footer>
  </div>;
}
function DocumentsPage({ docs, open, remove, upload }) {
  const [query, setQuery] = useState('');
  const filtered = docs.filter((doc) => doc.name.toLowerCase().includes(query.toLowerCase()));
  return <section className="panel glass-card documents-page"><div className="panel-heading"><div><p className="section-kicker">YOUR FILE LIBRARY</p><h2>My documents <span className="title-count">{docs.length}</span></h2><p className="heading-subtitle">Every agreement, organized for a closer read.</p></div><button className="button button-primary" onClick={upload}><Plus size={16} /> Add a document</button></div><div className="full-table-toolbar"><label className="full-search"><Search size={15} /><input placeholder="Search your documents" value={query} onChange={(event) => setQuery(event.target.value)} /></label><button className="button button-quiet button-sm"><Filter size={14} /> Most recent <ChevronDown size={14} /></button></div><DocumentsTable docs={filtered} open={open} remove={remove} /></section>;
}
function FindingsRail({ findings, selected, select, setPage }) {
  const groups = [...new Set(findings.map((finding) => finding.category))];
  return <section className="review-card findings-card"><div className="review-card-heading"><div><span className="review-icon"><Sparkles size={16} /></span><div><h2>What stands out</h2><p>{findings.length} findings linked to the text</p></div></div><span className="micro-pill"><Check size={12} /> Evidence first</span></div>{!findings.length && <div className="no-findings">No findings were found in this document.</div>}{groups.map((category) => { const [label, Icon] = CATEGORIES[category] || ['Finding', FileText]; return <div className="finding-group" key={category}><div className="finding-group-heading"><span>{label}</span><span>{findings.filter((item) => item.category === category).length}</span></div>{findings.filter((item) => item.category === category).map((finding) => <button className={'finding-item' + (selected === finding.id ? ' finding-selected' : '')} key={finding.id} onClick={() => { select(finding.id); setPage(finding.page); }}><span className={'finding-icon severity-' + finding.severity}><Icon size={15} /></span><span className="finding-content"><span className="finding-title">{finding.summary}</span><span className="finding-sub">Page {finding.page} <i>·</i> {finding.severity === 'attention' ? 'Worth a closer look' : finding.severity === 'review' ? 'Review in context' : 'For your awareness'}</span></span><ChevronRight size={15} className="finding-chevron" /></button>)}</div>; })}<div className="review-note"><ShieldCheck size={14} /><p>Findings point to source wording. How that language applies depends on your situation.</p></div></section>;
}
function DocumentPages({ doc, page, setPage, selected }) {
  const refs = useRef({});
  useEffect(() => { if (refs.current[page]) refs.current[page].scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [page, selected]);
  return <section className="document-viewer"><div className="viewer-toolbar"><div className="viewer-title"><span className="viewer-title-icon"><FileText size={16} /></span><strong>{doc.name}</strong><span className="viewer-toolbar-divider" />{doc.page_count} pages</div><div className="viewer-controls"><button disabled={page <= 1} onClick={() => setPage(Math.max(1, page - 1))}><ChevronLeft size={15} /></button><span>Page <strong>{page}</strong> of {doc.page_count}</span><button disabled={page >= doc.page_count} onClick={() => setPage(Math.min(doc.page_count, page + 1))}><ChevronRight size={15} /></button><span className="viewer-toolbar-divider" /><IconButton label="More page options"><MoreHorizontal size={17} /></IconButton></div></div><div className="pages-scroll">{doc.pages.map((source) => <article key={source.page} ref={(element) => { refs.current[source.page] = element; }} className={'paper-page' + (page === source.page ? ' paper-current' : '')}><div className="paper-topline"><Brand compact /><span>PROFESSIONAL SERVICES</span></div><div className="paper-content"><div className="paper-number">0{source.page}</div>{source.text.split('\n').filter(Boolean).map((line, index) => <p className={index === 0 && source.page === 1 ? 'paper-heading' : ''} key={source.page + '-' + index}>{line}</p>)}<div className="paper-evidence">{doc.findings.filter((finding) => finding.page === source.page).slice(0, 2).map((finding) => <span className="paper-cite" key={finding.id}><span><Sparkles size={12} /> {CATEGORIES[finding.category]?.[0] || 'Finding'}</span><span>Linked finding <ArrowUpRight size={13} /></span></span>)}</div></div><div className="paper-footer"><span>CLAUSELENS · SAMPLE FOR REVIEW</span><span>PAGE {String(source.page).padStart(2, '0')}</span></div></article>)}</div></section>;
}
function AskPanel({ doc, ask, setPage }) {
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([]);
  const send = async (text) => {
    const value = text.trim();
    if (!value || busy) return;
    setBusy(true);
    setQuestion('');
    setMessages((items) => items.concat({ role: 'user', content: value, id: crypto.randomUUID() }));
    try { const result = await ask(value); setMessages((items) => items.concat({ role: 'assistant', ...result, id: crypto.randomUUID() })); }
    catch (error) { setMessages((items) => items.concat({ role: 'error', content: error.message || 'I couldn’t get an answer right now.', id: crypto.randomUUID() })); }
    finally { setBusy(false); }
  };
  return <section className="review-card ask-card"><div className="review-card-heading"><div><span className="review-icon ask-icon"><MessageCircle size={16} /></span><div><h2>Ask this document</h2><p>Answers point back to the agreement</p></div></div><Badge>{doc.summary?.mode === 'openai' ? 'AI + sources' : 'Local search'}</Badge></div><div className="ask-messages">{!messages.length && <div className="ask-welcome"><span className="ask-orbit"><Sparkles size={18} /></span><strong>Start with what matters to you.</strong><p>Ask a question and I’ll bring relevant passages into view.</p></div>}{messages.map((message) => <div className={'chat-message message-' + message.role} key={message.id}><span className="chat-avatar">{message.role === 'user' ? 'H' : <Sparkles size={14} />}</span><div><div className="chat-name">{message.role === 'user' ? 'You' : message.role === 'error' ? 'Something went wrong' : 'ClauseLens'}</div><p>{message.content}</p>{message.citations?.map((cite, index) => <button className="chat-citation" key={cite.page + '-' + index} onClick={() => setPage(cite.page)}><span>PAGE {String(cite.page).padStart(2, '0')}</span><span>“{cite.text}”</span><ArrowUpRight size={13} /></button>)}</div></div>)}{busy && <div className="chat-message message-assistant"><span className="chat-avatar"><LoaderCircle size={14} className="spin" /></span><div><div className="chat-name">ClauseLens</div><p className="thinking-text">Looking for the right passages…</p></div></div>}</div>{!messages.length && <div className="quick-questions">{QUESTIONS.map((text) => <button key={text} onClick={() => send(text)}>{text}<ArrowUpRight size={12} /></button>)}</div>}<form className="ask-input-wrap" onSubmit={(event) => { event.preventDefault(); send(question); }}><input aria-label="Ask a question about this agreement" placeholder="Ask a question about this agreement…" value={question} onChange={(event) => setQuestion(event.target.value)} /><button aria-label="Send question" disabled={!question.trim() || busy}>{busy ? <LoaderCircle size={16} className="spin" /> : <Send size={15} />}</button></form><p className="ask-foot"><LockKeyhole size={11} /> Answers use this document’s text.</p></section>;
}
function ReviewWorkspace({ doc, back, ask, remove }) {
  const [page, setPage] = useState(1);
  const [selected, select] = useState('');
  return <div className="review-workspace"><div className="review-page-header"><div><button className="back-link" onClick={back}><ArrowLeft size={14} /> All documents</button><div className="analysis-heading"><span className="analysis-file-icon"><FileText size={19} /></span><div><h1>{doc.name}</h1><p>{doc.page_count} pages <i>·</i> Added {dateLabel(doc.created_at)} <i>·</i> {sizeLabel(doc.file_size)}</p></div></div></div><div className="review-page-actions"><Badge tone="success" dot>Review ready</Badge><button className="button button-quiet button-sm" onClick={() => window.print()}><ArrowUpRight size={15} /> Print notes</button><IconButton label="Remove document" onClick={() => remove(doc)}><Trash2 size={16} /></IconButton></div></div><div className="analysis-summary glass-card"><span className="summary-spark"><Sparkles size={15} /></span><div><strong>{doc.summary?.mode === 'openai' ? 'AI summary from your agreement' : 'Document review summary'}</strong><p>{doc.summary?.overview || 'Explore key details and open the cited passage to see its surrounding context.'}</p>{doc.summary?.key_points?.length > 0 && <ul className="summary-points">{doc.summary.key_points.slice(0, 5).map((point, index) => <li key={index}>{point}</li>)}</ul>}</div><span className="summary-label">{doc.summary?.mode === 'openai' ? 'AI SUMMARY' : 'REVIEW GUIDE'}</span></div><div className="review-grid"><FindingsRail findings={doc.findings} selected={selected} select={select} setPage={setPage} /><DocumentPages doc={doc} page={page} setPage={setPage} selected={selected} /><AskPanel doc={doc} ask={ask} setPage={setPage} /></div><footer className="page-footer"><span><ShieldCheck size={14} /> Your review space</span><span>ClauseLens organizes text for review. Consider professional guidance for consequential decisions.</span></footer></div>;
}
function UploadDialog({ close, upload }) {
  const [file, setFile] = useState(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const input = useRef(null);
  const choose = (candidate) => { if (!candidate) return; if (candidate.type !== 'application/pdf' && !candidate.name.toLowerCase().endsWith('.pdf')) { setError('Choose a PDF file to start a review.'); return; } if (candidate.size > 15 * 1048576) { setError('This demo accepts PDFs up to 15 MB.'); return; } setError(''); setFile(candidate); };
  const submit = async () => { if (!file) return; setBusy(true); setError(''); try { await upload(file); close(); } catch (issue) { setError(issue.message); } finally { setBusy(false); } };
  return <div className="modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget) close(); }}><section className="upload-modal glass-card" role="dialog" aria-modal="true" aria-labelledby="upload-title"><div className="modal-heading"><div><p className="section-kicker">A CLOSER READ STARTS HERE</p><h2 id="upload-title">Add an agreement</h2></div><IconButton label="Close" onClick={close}><X size={17} /></IconButton></div><p className="modal-description">Bring in a text-based PDF and we’ll organize notable passages by page.</p><button className={'dropzone' + (drag ? ' dropzone-active' : '') + (file ? ' dropzone-has-file' : '')} onClick={() => input.current?.click()} onDragOver={(event) => { event.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(event) => { event.preventDefault(); setDrag(false); choose(event.dataTransfer.files[0]); }}><input ref={input} className="sr-only" type="file" accept="application/pdf,.pdf" onChange={(event) => choose(event.target.files?.[0])} /><span className="drop-icon">{file ? <Check size={21} /> : <UploadCloud size={22} />}</span>{file ? <><strong>{file.name}</strong><span>{sizeLabel(file.size)} · Ready to review</span></> : <><strong>Drop a PDF here or browse files</strong><span>PDF up to 15 MB · Text PDFs in this first release</span></>}</button>{error && <div className="upload-error" role="alert">{error}</div>}<div className="upload-modal-foot"><span><LockKeyhole size={13} /> Text is extracted for this review</span><div><button className="button button-quiet" onClick={close}>Cancel</button><button className="button button-primary" disabled={!file || busy} onClick={submit}>{busy ? <><LoaderCircle size={15} className="spin" />Reading pages…</> : <><FileSearch2 size={15} />Start review</>}</button></div></div></section></div>;
}
export default function App() {
  const [docs, setDocs] = useState([]);
  const [view, setView] = useState('overview');
  const [active, setActive] = useState(null);
  const [mode, setMode] = useState('demo');
  const [compact, setCompact] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const refresh = async () => {
    const response = await fetch(API + '/documents');
    if (!response.ok) throw new Error('Could not load your document library.');
    setDocs((await response.json()).documents || []);
    const health = await fetch(API + '/health');
    if (health.ok) setMode((await health.json()).storage);
  };
  useEffect(() => { refresh().catch((error) => setNotice(error.message)).finally(() => setLoading(false)); }, []);
  const open = async (id) => {
    setLoading(true);
    try {
      const response = await fetch(API + '/documents/' + id);
      if (!response.ok) throw new Error('Could not open this document.');
      setActive((await response.json()).document);
      setView('analysis');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) { setNotice(error.message); }
    finally { setLoading(false); }
  };
  const upload = async (file) => {
    const form = new FormData();
    form.append('file', file);
    const response = await fetch(API + '/documents/upload', { method: 'POST', body: form });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Could not review this PDF.');
    await refresh();
    setActive(data.document);
    setView('analysis');
    setNotice('Your document is ready to review.');
  };
  const remove = async (doc) => {
    if (doc.id === 'sample-service-agreement') { setNotice('The example stays in your library.'); return; }
    const response = await fetch(API + '/documents/' + doc.id, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok) { setNotice(data.detail || 'Could not remove this document.'); return; }
    setDocs((items) => items.filter((item) => item.id !== doc.id));
    if (active?.id === doc.id) { setActive(null); setView('documents'); }
    setNotice('Document removed from the library.');
  };
  const ask = async (id, question) => {
    const response = await fetch(API + '/documents/' + id + '/questions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Could not answer this question.');
    return data;
  };
  const navigate = async (next, id) => { if (next === 'analysis' && id) { await open(id); return; } setActive(null); setView(next); };
  const title = view === 'overview' ? 'Overview' : view === 'analysis' ? 'Review workspace' : view === 'activity' ? 'Activity' : 'My documents';
  return <div className="app-shell"><Sidebar view={view} navigate={navigate} docs={docs} upload={() => setUploadOpen(true)} compact={compact} setCompact={setCompact} /><main className="main-shell"><Topbar title={title} search={() => setView('documents')} upload={() => setUploadOpen(true)} mode={mode} /><div className="main-content">{notice && <div className="toast-note"><Sparkles size={15} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notification"><X size={15} /></button></div>}{loading && !docs.length ? <div className="loading-screen"><LoaderCircle size={24} className="spin" /><span>Setting up your review space…</span></div> : view === 'analysis' && active ? <ReviewWorkspace doc={active} back={() => navigate('documents')} ask={ask} remove={remove} /> : view === 'documents' ? <DocumentsPage docs={docs} open={open} remove={remove} upload={() => setUploadOpen(true)} /> : view === 'activity' ? <div className="activity-empty glass-card"><span><Activity size={21} /></span><h2>A little more room to think.</h2><p>Your review activity will appear here as your library grows.</p><button className="button button-quiet" onClick={() => setView('overview')}>Back to overview <ArrowRight size={14} /></button></div> : <Overview docs={docs} open={open} upload={() => setUploadOpen(true)} navigate={navigate} remove={remove} />}</div></main>{uploadOpen && <UploadDialog close={() => setUploadOpen(false)} upload={upload} />}</div>;
}
