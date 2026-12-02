import { useEffect, useRef, useState } from "react";
import { STORAGE_KEY, type GameState } from "./state";
import { freshApp, projectState, readApp, updateGame } from "./profiles";
export function useAcademy() {
  const [app, setApp] = useState(freshApp);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    try {
      setApp(readApp(localStorage.getItem(STORAGE_KEY)));
    } catch {
      setLoadError(
        "The saved classroom could not be loaded. Export it from another browser if available, or import a valid backup.",
      );
      setStorageError(true);
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready || loadError) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(app));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [app, ready, loadError]);
  const setState = (update: GameState | ((s: GameState) => GameState)) =>
    setApp((a) => updateGame(a, update));
  const restoreApp = (next: typeof app) => {
    setLoadError("");
    setApp(next);
  };
  return { app, setApp, restoreApp, state: projectState(app), setState, storageError, loadError, ready };
}
export function useClassroomMusic(enabled: boolean, volume: number, intense = false) {
  const volumeRef = useRef(volume);
  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);
  useEffect(() => {
    if (!enabled) return;
    const audio = new AudioContext();
    const resume = () => {
      void audio.resume().catch(() => {});
    };
    document.addEventListener("pointerdown", resume);
    resume();
    let step = 0;
    const notes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23];
    const play = () => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const now = audio.currentTime;
      oscillator.type = "sine";
      oscillator.frequency.value = notes[step % notes.length] ?? 261.63;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime((volumeRef.current / 100) * (intense ? 0.09 : 0.07), now + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(now);
      oscillator.stop(now + 2);
      step++;
    };
    play();
    const interval = window.setInterval(play, intense ? 720 : 1200);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("pointerdown", resume);
      void audio.close();
    };
  }, [enabled, intense]);
}
