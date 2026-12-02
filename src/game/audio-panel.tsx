import { Check, Music2, Play, Square, Volume2, VolumeX, Waves } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { AcademyModal } from './shared';
import { classroomAudio } from './audio-manager';
import { useAudioSnapshot, useSpeech } from './speech';
import type { AudioSettings } from './audio-settings';
export function AudioSettingsPanel({ settings, onChange, open, onClose, container, teacherMode }: { settings: AudioSettings; onChange: (patch: Partial<AudioSettings>) => void; open: boolean; onClose: () => void; container: HTMLElement | null; teacherMode: boolean }) {
  const audio=useAudioSnapshot();
  const speech=useSpeech(settings.voiceURI,settings.speechVolume);
  const toggles=[{key:'masterSound',label:'Master Sound',icon:Volume2},{key:'narration',label:'Voice / Narration',icon:Volume2},{key:'music',label:'Music',icon:Music2},{key:'soundEffects',label:'Sound Effects',icon:Waves}] as const;
  const sliders=[{key:'speechVolume',label:'Voice volume'},{key:'volume',label:'Music volume'},{key:'effectsVolume',label:'Sound-effects volume'}] as const;
  return <AcademyModal title="Audio Settings" description="Classroom sound and English voices" open={open} onClose={() => {speech.stop();onClose();}} container={container}>
    <div className="classroom-audio-settings">
      <div className="audio-switches">{toggles.map(({key,label,icon:Icon}) => <div className="audio-switch-row" key={key}><label htmlFor={`audio-${key}`}><Icon size={18} /> {label}</label><span>{settings[key] ? 'On' : 'Off'}</span><Switch id={`audio-${key}`} checked={settings[key]} onCheckedChange={value => onChange({[key]:value})} aria-label={label} /></div>)}</div>
      <div className="audio-volumes">{sliders.map(({key,label}) => <div key={key}><label htmlFor={`audio-${key}`}>{label}<strong>{settings[key]}%</strong></label><input id={`audio-${key}`} aria-label={label} type="range" min={0} max={100} value={settings[key]} onChange={e => onChange({[key]:Number(e.target.value)})} /></div>)}</div>
      <div className="audio-rate"><strong>Speech rate</strong><div role="group" aria-label="Speech rate">{(['slow','normal','fast'] as const).map(rate => <Button key={rate} size="sm" variant={settings.speechRate===rate ? 'adventure' : 'outline'} aria-pressed={settings.speechRate===rate} onClick={() => onChange({speechRate:rate})}>{rate==='slow' ? 'Slow' : rate==='fast' ? 'Fast' : 'Normal'}{settings.speechRate===rate && <Check size={14}/>}</Button>)}</div></div>
      <label className="audio-voice-label" htmlFor="classroom-english-voice">English voice</label><select id="classroom-english-voice" value={audio.selectedVoiceURI} onChange={e => onChange({voiceURI:e.target.value})} disabled={!audio.voices.length}>{!audio.voices.length && <option value="">No English voice available</option>}{audio.voices.map(voice => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} · {voice.lang}</option>)}</select>
      <p className="speech-note">Available voices depend on your browser and operating system.</p>
      <div className="audio-panel-actions"><Button variant="adventure" disabled={!audio.available || !settings.masterSound || !settings.narration} onClick={() => speech.speak('Welcome back to Sky Academy. Let’s fix the timetable together!')}><Play /> Preview Voice</Button><Button variant="outline" onClick={classroomAudio.stopAll}><Square /> Stop Audio</Button></div>
      <p className="audio-panel-status" role="status">{speech.speaking ? 'Playing…' : audio.error || (!audio.available ? 'Audio is unavailable in this browser. The teacher can open the script and read it aloud.' : !settings.masterSound ? 'Master Sound is off.' : 'Ready for classroom audio.')}</p>
      {audio.needsGesture && settings.masterSound && <Button variant="outline" onClick={() => void classroomAudio.enable()}><Volume2 /> Click to enable classroom audio.</Button>}
      {!audio.musicAvailable && <p className="speech-note">Music and sound effects are unavailable here. All learning activities still work.</p>}
      {teacherMode && <details className="audio-diagnostics"><summary>Browser audio details</summary><p>Web Audio: {classroomAudio.diagnostics().contextState} · English voices: {audio.voices.length} · Speech: {audio.status}</p><p>Music is kept below narration and reduced while a voice is playing.</p></details>}
    </div>
  </AcademyModal>;
}
