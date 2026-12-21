import { describe, expect, it, vi } from 'vitest';
import { openTeacherGuide, teacherGuideDocument } from './teacher-guide';

describe('local Teacher Guide printing', () => {
  it('escapes authored text instead of executing embedded markup', () => {
    const html = teacherGuideDocument([{ id: 'test', title: '<script>bad()</script>', paragraphs: ['<img src=x onerror="bad()">'], items: ['A & B'] }]);
    expect(html).not.toContain('<script>bad()');
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;script&gt;bad()&lt;/script&gt;');
    expect(html).toContain('A &amp; B');
  });
  it('does not read saved profiles or send guide data to a service', () => {
    const read = vi.spyOn(Storage.prototype, 'getItem');
    const html = teacherGuideDocument();
    expect(read).not.toHaveBeenCalled();
    expect(html).not.toMatch(/<script|<link|<img|https?:\/\//);
    read.mockRestore();
  });
  it('signals a blocked tab so the in-app print fallback stays available', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    expect(openTeacherGuide()).toBe(false);
    expect(open).toHaveBeenCalledWith('', '_blank');
    open.mockRestore();
  });
  it('handles fullscreen-style browser restrictions on opening tabs without crashing', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => { throw new Error('Denied'); });
    expect(openTeacherGuide()).toBe(false);
    open.mockRestore();
  });
  it('covers both chapters, direct Chapter 2 start, and multi-chapter backups', () => {
    const html = teacherGuideDocument();
    for (const text of ['Chapter 1: My Classes', 'Chapter 2: Finding Things', 'Muddle Master', 'Clutter Magpie', 'Final Timetable Seal', 'Final Satchel Seal', 'without completing Chapter 1', 'lake/rake', 'lights/right', 'Thing | Where?', 'Guest Cottage welcome note', 'Echo Courtyard', 'Chapter 1-only backups', 'Merge', 'Replace all data', 'all 588 tasks', 'Print Teacher Guide'])
      expect(html).toContain(text.replace(/&/g, '&amp;'));
    expect(html).not.toMatch(/all 294 tasks|Chapter 1 Release Candidate/);
  });
});