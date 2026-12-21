import { useState } from 'react';
import { CheckCircle2, ClipboardCheck, AlertTriangle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AcademyModal } from './shared';
import type { AuditFinding, AuditStatus } from './chapter-content/audit';
import { runAllContentAudits, type CombinedAudit } from './chapter-content/chapter-two-audit';

type Scope = 'all' | 'ch1' | 'ch2';
const scopes: { id: Scope; label: string }[] = [{ id: 'all', label: 'Both chapters' }, { id: 'ch1', label: 'Chapter 1' }, { id: 'ch2', label: 'Chapter 2' }];
const Mark = ({ status }: { status: AuditStatus }) => status === 'Pass' ? <CheckCircle2 size={18} /> : status === 'Warning' ? <AlertTriangle size={18} /> : <XCircle size={18} />;

export function ContentAuditPanel({ teacherMode, open, container, onClose }: { teacherMode: boolean; open: boolean; container: HTMLElement | null; onClose: () => void }) {
  const [result, setResult] = useState<CombinedAudit | null>(null);
  const [scope, setScope] = useState<Scope>('all');
  const [filter, setFilter] = useState<'all' | AuditStatus>('all');
  if (!teacherMode) return null;
  const chapters = result?.chapters.filter(c => scope === 'all' || c.id === scope) ?? [];
  const findings: (AuditFinding & { chapter: string })[] = [
    ...(scope === 'all' && result ? result.findings.map(f => ({ ...f, chapter: 'Both chapters' })) : []),
    ...chapters.flatMap(c => c.audit.findings.map(f => ({ ...f, chapter: c.id === 'ch1' ? 'Chapter 1' : 'Chapter 2' }))),
  ];
  const shown = findings.filter(f => filter === 'all' || f.status === filter);
  const total = chapters.reduce((n, c) => n + c.audit.total, 0);
  return <AcademyModal title="Content Audit · Chapters 1 & 2" description="Teacher diagnostics · local content only · no student answers or records are changed." open={open} container={container} onClose={onClose}>
    <div className="content-audit-panel">
      <div className="audit-toolbar">
        <Button variant="teacher" onClick={() => setResult(runAllContentAudits())}><ClipboardCheck /> Run Content Audit</Button>
        {result && <span role="status">{total} tasks · {findings.filter(f => f.status === 'Fail').length} fails · {findings.filter(f => f.status === 'Warning').length} warnings</span>}
      </div>
      {result && <>
        <div className="audit-filters" role="group" aria-label="Chapter">{scopes.map(s => <Button key={s.id} size="sm" variant={scope === s.id ? 'teacher' : 'outline'} aria-pressed={scope === s.id} onClick={() => setScope(s.id)}>{s.label}</Button>)}</div>
        <div className="audit-tables">{chapters.map(c => <table key={c.id} className="audit-counts"><caption>{c.title}: {c.audit.normalTotal} normal + {c.audit.bossTotal} boss = {c.audit.total}</caption><thead><tr><th scope="col">Bank</th><th scope="col">A1</th><th scope="col">A2</th><th scope="col">B1</th></tr></thead><tbody>{c.audit.banks.map(bank => <tr key={bank.id}><th scope="row">{bank.label}</th>{bank.counts.map((count, i) => <td key={i}>{count}</td>)}</tr>)}</tbody></table>)}</div>
        {scope === 'all' && <p className="audit-grand">Grand total: {result.total} playable tasks · {result.status}</p>}
        <div className="audit-filters" role="group" aria-label="Audit result filter">{(['all','Pass','Warning','Fail'] as const).map(value => <Button key={value} size="sm" variant={filter === value ? 'teacher' : 'outline'} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value === 'all' ? 'All results' : value}</Button>)}</div>
        <div className="audit-results" tabIndex={0} role="region" aria-label="Content audit results">{shown.map((finding, i) => <article key={`${finding.chapter}-${finding.check}-${i}`} className={`audit-finding audit-${finding.status.toLowerCase()}`}><strong><Mark status={finding.status} /> {finding.status} · {finding.chapter} · {finding.check}</strong><p>{finding.detail}</p>{finding.ids.length > 0 && <code>{finding.ids.join(' · ')}</code>}</article>)}{shown.length === 0 && <p>No {filter === 'all' ? '' : `${filter.toLowerCase()} `}results.</p>}</div>
      </>}
    </div>
  </AcademyModal>;
}
