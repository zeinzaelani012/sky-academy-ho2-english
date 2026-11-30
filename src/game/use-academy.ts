import { useEffect, useRef, useState } from 'react';
import { initialState, readSavedState, STORAGE_KEY } from './state';
export function useAcademy() {
  const [state, setState] = useState(initialState);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try { setState(readSavedState(localStorage.getItem(STORAGE_KEY))); } catch { setStorageError(true); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { setStorageError(true); }
  }, [state, ready]);
  return { state, setState, storageError };
}
export function useClassroomMusic(enabled: boolean, volume: number) {
  const volumeRef = useRef(volume);
  useEffect(() => { volumeRef.current = volume; }, [volume]);
  useEffect(() => {
    if (!enabled) return;
    const audio = new AudioContext();
    const resume = () => { void audio.resume().catch(() => {}); };
    document.addEventListener('pointerdown', resume);
    resume();
    let step = 0;
    const notes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23];
    const play = () => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const now = audio.currentTime;
      oscillator.type = 'sine'; oscillator.frequency.value = notes[step % notes.length] ?? 261.63;
      gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(volumeRef.current / 100 * 0.07, now + 0.2); gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(now); oscillator.stop(now + 2); step++;
    };
    play(); const interval = window.setInterval(play, 1200);
    return () => { window.clearInterval(interval); document.removeEventListener('pointerdown', resume); void audio.close(); };
  }, [enabled]);
}