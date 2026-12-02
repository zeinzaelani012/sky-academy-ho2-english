import { useEffect, useRef, useState } from "react";
import { Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
export function useSpeech(voiceURI: string, volume: number) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [available, setAvailable] = useState(false);
  const [speaking, setSpeaking] = useState("");
  const [error, setError] = useState("");
  const [paused, setPaused] = useState(false);
  const sequence = useRef(0);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    setAvailable(true);
    const update = () =>
      setVoices(
        window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en")),
      );
    update();
    window.speechSynthesis.addEventListener("voiceschanged", update);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", update);
      sequence.current++;
      window.speechSynthesis.cancel();
    };
  }, []);
  const stop = () => {
    sequence.current++;
    window.speechSynthesis?.cancel();
    setSpeaking("");
    setPaused(false);
  };
  const speak = (text: string, rate = 0.85) => {
    if (!available) {
      setError("Pronunciation is unavailable in this browser.");
      return;
    }
    stop();
    setError("");
    const token = sequence.current;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = rate;
    utterance.volume = volume / 100;
    const selected =
      voices.find((v) => v.voiceURI === voiceURI) ?? voices.find((v) => v.default) ?? voices[0];
    if (selected) utterance.voice = selected;
    utterance.onend = () => {
      if (sequence.current === token) {
        setSpeaking("");
        setPaused(false);
      }
    };
    utterance.onerror = (e) => {
      if (sequence.current !== token) return;
      setSpeaking("");
      setPaused(false);
      if (e.error !== "canceled" && e.error !== "interrupted")
        setError("This system voice could not play. Try a different voice or browser.");
    };
    setSpeaking(text);
    window.speechSynthesis.speak(utterance);
  };
  const pause = () => {
    if (!speaking) return;
    window.speechSynthesis.pause();
    setPaused(true);
  };
  const resume = () => {
    window.speechSynthesis.resume();
    setPaused(false);
  };
  return { voices, available, speaking, error, paused, speak, stop, pause, resume };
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
