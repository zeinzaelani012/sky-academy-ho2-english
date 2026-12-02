import { useEffect, useState } from "react";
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
