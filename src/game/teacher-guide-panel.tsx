import { useState } from 'react';
import { createPortal } from 'react-dom';
import * as Tabs from '@radix-ui/react-tabs';
import { BookOpen, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AcademyModal } from './shared';
import { openTeacherGuide, teacherGuide, teacherQuickStart, type GuideSection } from './teacher-guide';

function GuideContent({ section }: { section: GuideSection }) {
  return <section><h2>{section.title}</h2>{section.paragraphs.map(p => <p key={p}>{p}</p>)}<ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul></section>;
}

export function TeacherGuidePanel({ open, teacherMode, onClose, container }: {
  open: boolean; teacherMode: boolean; onClose: () => void; container: HTMLElement | null;
}) {
  const [fallback, setFallback] = useState(false);
  const [error, setError] = useState('');
  if (!teacherMode || !open) return null;
  const print = () => {
    if (fallback) {
      try { window.print(); } catch { setError('Printing is unavailable. Read the guide here or try another desktop browser.'); }
    } else if (!openTeacherGuide()) setFallback(true);
  };
  return <>
    <AcademyModal title="Teacher Guide" description="Sky Academy: My Classes · Chapter 1" open={open} onClose={onClose} container={container}>
      <div className="teacher-guide-panel">
        <div className="guide-toolbar"><span><BookOpen size={18} /> Classroom reference</span><Button variant="adventure" onClick={print}><Printer /> Print Teacher Guide</Button></div>
        {fallback && <p className="guide-print-status" role="status">The new tab was blocked. Select Print Teacher Guide again to print only the guide from this window.</p>}
        {error && <p role="status">{error}</p>}
        <Tabs.Root defaultValue="quickstart" className="guide-layout" orientation="vertical">
          <Tabs.List aria-label="Teacher Guide sections" className="guide-sections">
            <Tabs.Trigger value="quickstart" asChild><Button variant="ghost">Quick start</Button></Tabs.Trigger>
            {teacherGuide.map(section => <Tabs.Trigger key={section.id} value={section.id} asChild><Button variant="ghost">{section.title}</Button></Tabs.Trigger>)}
          </Tabs.List>
          <Tabs.Content value="quickstart" className="guide-reading" tabIndex={0}><h2>Five-step quick start</h2><ol>{teacherQuickStart.map(step => <li key={step}>{step}</li>)}</ol><p>Chapter 1 Release Candidate · 2 December 2026</p><p>294 tasks · 6 free supports · 14 achievements</p><p>Browser voices, physical printing, projector sound, and other browser engines need a classroom-device check. This is not a fully offline or mobile version.</p></Tabs.Content>
          {teacherGuide.map(section => <Tabs.Content key={section.id} value={section.id} className="guide-reading" tabIndex={0}><GuideContent section={section} /></Tabs.Content>)}
        </Tabs.Root>
      </div>
    </AcademyModal>
    {fallback && createPortal(<article className="teacher-guide-print-root"><h1>Sky Academy: My Classes — Chapter 1</h1><p>Teacher Guide · Chapter 1 Release Candidate · 2 December 2026</p><h2>Five-step quick start</h2><ol>{teacherQuickStart.map(step => <li key={step}>{step}</li>)}</ol>{teacherGuide.map(section => <GuideContent key={section.id} section={section} />)}</article>, document.body)}
  </>;
}