import { useState } from 'react';
import { CheckCircle2, ClipboardCheck, AlertTriangle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AcademyModal } from './shared';
import { runContentAudit, type ContentAudit, type AuditStatus } from './chapter-content/audit';

const Mark = ({ status }: { status: AuditStatus }) => status === 'Pass' ? <CheckCircle2 size={18} /> : status === 'Warning' ? <AlertTriangle size={18} /> : <XCircle size={18} />;
export function ContentAuditPanel({ teacherMode, open, container, onClose }: { teacherMode: boolean; open: boolean; container: HTMLElement | null; onClose: () => void }) {
  const [result, setResult] = useState<ContentAudit | null>(null);
  const [filter, setFilter] = useState<'all' | AuditStatus>('all');
  if (!teacherMode) return null;
  return <AcademyModal title="Chapter 1 Content Audit" description="Teacher diagnostics · local content only · no student answers or records are changed." open={open} container={container} onClose={onClose}>
    <div className="content-audit-panel">
      <div className="audit-toolbar"><Button variant="teacher" onClick={() => setResult(runContentAudit())}><ClipboardCheck /> Run Content Audit</Button>{result && <span role="status">{result.total} tasks · {result.findings.filter(f => f.status === 'Fail').length} fails · {result.findings.filter(f => f.status === 'Warning').length} warnings</span>}</div>
      {result && <>
        <table className="audit-counts"><caption>{result.normalTotal} normal-stage tasks + {result.bossTotal} boss tasks</caption><thead><tr><th scope="col">Bank</th><th scope="col">A1</th><th scope="col">A2</th><th scope="col">B1</th></tr></thead><tbody>{result.banks.map(bank => <tr key={bank.id}><th scope="row">{bank.label}</th>{bank.counts.map((count, i) => <td key={i}>{count}</td>)}</tr>)}</tbody></table>
        <div className="audit-filters" role="group" aria-label="Audit result filter">{(['all','Pass','Warning','Fail'] as const).map(value => <Button key={value} size="sm" variant={filter === value ? 'teacher' : 'outline'} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value === 'all' ? 'All results' : value}</Button>)}</div>
        <div className="audit-results" tabIndex={0} role="region" aria-label="Content audit results">{result.findings.filter(f => filter === 'all' || f.status === filter).map((finding, i) => <article key={`${finding.check}-${i}`} className={`audit-finding audit-${finding.status.toLowerCase()}`}><strong><Mark status={finding.status} /> {finding.status} · {finding.check}</strong><p>{finding.detail}</p>{finding.ids.length > 0 && <code>{finding.ids.join(' · ')}</code>}</article>)}{filter !== 'all' && !result.findings.some(f => f.status === filter) && <p>No {filter.toLowerCase()} results.</p>}</div>
      </>}
    </div>
  </AcademyModal>;
}
