import { useEffect, useRef, useSyncExternalStore } from "react";
import { Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { classroomAudio } from "./audio-manager";
export function useAudioSnapshot() {
  return useSyncExternalStore(classroomAudio.subscribe, classroomAudio.getSnapshot, classroomAudio.getServerSnapshot);
}
export function useSpeech(voiceURI: string, volume: number) {
  const owner = useRef(Symbol("classroom-narration"));
  const state = useAudioSnapshot();
  useEffect(() => {
    const release = classroomAudio.mount();
    return () => { classroomAudio.stopSpeech(owner.current); release(); };
  }, []);
  const owned = state.owner === owner.current;
  return {
    voices: state.voices, available: state.available,
    speaking: owned ? state.speaking : "", error: state.error,
    paused: owned && state.status === "paused",
    status: owned ? state.status : "idle",
    speak: (text: string, rate?: number) => classroomAudio.speak(text, rate, owner.current, { voiceURI, volume }),
    stop: () => classroomAudio.stopSpeech(owner.current),
    pause: classroomAudio.pauseSpeech,
    resume: classroomAudio.resumeSpeech,
  };
}
export function PronounceButton({
  text,
  speech,
  label,
}: {
  text: string;
  speech: ReturnType<typeof useSpeech>;
  label?: string;
}) {
  const active = speech.speaking === text;
  return (
    <Button
      variant="ghost"
      size="icon"
      title={
        speech.available
          ? `Pronounce ${label ?? text}`
          : "Pronunciation unavailable in this browser"
      }
      aria-label={active ? `Stop pronunciation of ${label ?? text}` : `Pronounce ${label ?? text}`}
      disabled={!speech.available}
      onClick={() => (active ? speech.stop() : speech.speak(text))}
    >
      {active ? <Square /> : <Volume2 />}
    </Button>
  );
}
export function VoiceControls({
  speech,
  voiceURI,
  onVoice,
  volume,
  onVolume,
}: {
  speech: ReturnType<typeof useSpeech>;
  voiceURI: string;
  onVoice: (v: string) => void;
  volume: number;
  onVolume: (v: number) => void;
}) {
  return (
    <div className="voice-controls">
      <Volume2 size={16} />
      <label htmlFor="system-voice">System voice</label>
      <select
        id="system-voice"
        value={speech.voices.some((v) => v.voiceURI === voiceURI) ? voiceURI : ""}
        onChange={(e) => onVoice(e.target.value)}
        disabled={!speech.available}
      >
        <option value="">
          {speech.voices.length ? "Default English voice" : "Browser default voice"}
        </option>
        {speech.voices.map((v) => (
          <option key={v.voiceURI} value={v.voiceURI}>
            {v.name} ({v.lang})
          </option>
        ))}
      </select>
      <label htmlFor="speech-volume">Voice volume</label>
      <input
        id="speech-volume"
        type="range"
        min={0}
        max={100}
        value={volume}
        onChange={(e) => onVolume(Number(e.target.value))}
      />
      {speech.speaking && (
        <Button
          variant="ghost"
          size="icon"
          title="Stop voice"
          aria-label="Stop voice"
          onClick={speech.stop}
        >
          <Square />
        </Button>
      )}
    </div>
  );
}
