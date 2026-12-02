import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { useAcademy } from './use-academy';
import { STORAGE_KEY } from './state';
import { freshApp } from './profiles';

afterEach(() => { cleanup(); localStorage.clear(); });
it('preserves an unreadable original save through edits until an explicit valid restore', async () => {
  localStorage.setItem(STORAGE_KEY, '{broken');
  const { result } = renderHook(useAcademy);
  await waitFor(() => expect(result.current.ready).toBe(true));
  expect(result.current.loadError).not.toBe('');
  expect(localStorage.getItem(STORAGE_KEY)).toBe('{broken');
  act(() => result.current.setState(s => ({ ...s, difficulty: 'easy' })));
  expect(localStorage.getItem(STORAGE_KEY)).toBe('{broken');
  const restored = freshApp();
  act(() => result.current.restoreApp(restored));
  await waitFor(() => expect(result.current.loadError).toBe(''));
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toEqual(restored);
});