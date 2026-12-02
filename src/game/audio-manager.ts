import { defaultAudioSettings, type AudioSettings } from './audio-settings';
export type MusicScene = 'map' | 'stage' | 'boss' | 'celebration';
export type SoundEffect = 'selection' | 'correct' | 'incorrect' | 'task' | 'stage' | 'power' | 'achievement' | 'boss-hit' | 'rage' | 'victory' | 'chapter';
export type SpeechStatus = 'idle' | 'playing' | 'paused' | 'finished' | 'error';
export interface AudioSnapshot {
  voices: SpeechSynthesisVoice[];
  selectedVoiceURI: string;
  available: boolean;
  status: SpeechStatus;
  speaking: string;
  owner: symbol | null;
  error: string;
  enabled: boolean;
  needsGesture: boolean;
  musicAvailable: boolean;
}
const emptySnapshot: AudioSnapshot = { voices:[], selectedVoiceURI:'', available:false, status:'idle', speaking:'', owner:null, error:'', enabled:false, needsGesture:true, musicAvailable:false };
const rateValues = { slow:0.65, normal:0.85, fast:1.05 };
const melodies: Record<MusicScene, number[]> = {
  map:[261.63,329.63,392,329.63,293.66,349.23,440,349.23],
  stage:[293.66,349.23,440,349.23,261.63,329.63,392,329.63],
  boss:[329.63,392,440,392,293.66,349.23,392,349.23],
  celebration:[261.63,329.63,392,523.25,440,392,329.63,392],
};
const effects: Record<SoundEffect, number[]> = {
  selection:[392], correct:[523.25,659.25], incorrect:[349.23,329.63], task:[392,523.25], stage:[523.25,659.25,783.99],
  power:[440,659.25], achievement:[523.25,783.99,1046.5], 'boss-hit':[392,523.25], rage:[329.63,392,349.23], victory:[523.25,659.25,783.99,1046.5], chapter:[523.25,783.99,1046.5],
};
export function englishVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const unique = new Map(voices.filter(v => /^en(?:[-_]|$)/i.test(v.lang)).map(v => [v.voiceURI,v]));
  return [...unique.values()].sort((a,b) => Number(b.default)-Number(a.default) || a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name) || a.voiceURI.localeCompare(b.voiceURI));
}
export function speechChunks(text: string): string[] {
  const chunks:string[]=[];
  for (const sentence of text.trim().match(/[^.!?]+[.!?]*\s*/g) ?? []) {
    let remaining=sentence.trim();
    while (remaining.length>220) {
      const space=remaining.lastIndexOf(' ',220);
      const split=space>40 ? space : 220;
      chunks.push(remaining.slice(0,split)); remaining=remaining.slice(split).trim();
    }
    if (remaining) chunks.push(remaining);
  }
  return chunks;
}
/** No browser access at module evaluation. All browser resources belong to this service. */
export class ClassroomAudioManager {
  private settings=defaultAudioSettings();
  private snapshot:AudioSnapshot=emptySnapshot;
  private listeners=new Set<() => void>();
  private users=0;
  private synth:SpeechSynthesis | null=null;
  private context:AudioContext | null=null;
  private musicBus:GainNode | null=null;
  private effectsBus:GainNode | null=null;
  private scene:MusicScene='map';
  private sceneBuses=new Map<MusicScene,GainNode>();
  private nodes=new Set<OscillatorNode>();
  private musicNodes=new Set<OscillatorNode>();
  private interval:ReturnType<typeof setInterval> | null=null;
  private voiceRetry:ReturnType<typeof setTimeout> | null=null;
  private watchdog:ReturnType<typeof setTimeout> | null=null;
  private utterance:SpeechSynthesisUtterance | null=null;
  private token=0;
  private lastSpeechAt=-Infinity;
  private lastEffectAt=-Infinity;
  private nextNote=0;
  private note=0;
  private visible=true;
  private activated=false;
  private resumePending:Promise<void> | null=null;
  private stopped=false;
  subscribe=(listener:() => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  getSnapshot=() => this.snapshot;
  getServerSnapshot=() => emptySnapshot;
  private publish(update:Partial<AudioSnapshot>) {
    this.snapshot={...this.snapshot,...update}; for(const listener of this.listeners) listener();
  }
  mount=() => {
    this.users++;
    if(this.users===1 && typeof window!=='undefined') {
      this.synth=window.speechSynthesis ?? null;
      this.visible=document.visibilityState!=='hidden';
      this.synth?.addEventListener('voiceschanged',this.refreshVoices);
      document.addEventListener('pointerdown',this.gesture,true);
      document.addEventListener('keydown',this.gesture,true);
      document.addEventListener('visibilitychange',this.visibility);
      this.refreshVoices();
      this.voiceRetry=setTimeout(this.refreshVoices,400);
      this.publish({musicAvailable:typeof window.AudioContext==='function'});
    }
    return () => {
      this.users=Math.max(0,this.users-1);
      if(this.users===0) this.dispose();
    };
  };
  refreshVoices=() => {
    let voices:SpeechSynthesisVoice[]=[];
    try { voices=englishVoices(this.synth?.getVoices() ?? []); } catch { /* No voice is a supported fallback. */ }
    const selected=voices.find(v => v.voiceURI===this.settings.voiceURI) ?? voices[0];
    this.publish({voices,selectedVoiceURI:selected?.voiceURI ?? '',available:Boolean(selected && typeof SpeechSynthesisUtterance==='function')});
  };
  configure(settings:AudioSettings) {
    const old=this.settings; this.settings={...settings};
    if(old.voiceURI!==settings.voiceURI) this.refreshVoices();
    if(!settings.masterSound || !settings.narration || settings.speechVolume===0) this.stopSpeech();
    if(old.voiceURI!==settings.voiceURI || old.speechRate!==settings.speechRate) this.stopSpeech();
    this.updateGains(); this.syncMusic();
  }
  setScene(scene:MusicScene) {
    if(this.scene===scene) return;
    const before=this.scene;this.scene=scene;
    if(this.context) {
      this.ramp(this.sceneBuses.get(before)?.gain,0,0.7);
      this.ramp(this.sceneBuses.get(scene)?.gain,1,0.7);
    }
  }
  private gesture=() => { void this.enable(); };
  enable=async ():Promise<void> => {
    if(typeof window==='undefined' || !this.visible || !this.settings.masterSound) return;
    this.activated=true;this.stopped=false;
    if(!this.context && typeof window.AudioContext==='function') {
      try {
        this.context=new window.AudioContext();
        this.musicBus=this.context.createGain();this.effectsBus=this.context.createGain();
        this.musicBus.gain.value=0;this.effectsBus.gain.value=0;
        this.musicBus.connect(this.context.destination);this.effectsBus.connect(this.context.destination);
        for(const scene of Object.keys(melodies) as MusicScene[]) {
          const bus=this.context.createGain();bus.gain.value=scene===this.scene ? 1 : 0;bus.connect(this.musicBus);this.sceneBuses.set(scene,bus);
        }
      } catch { this.publish({musicAvailable:false,enabled:false,needsGesture:true}); return; }
    }
    if(this.context) {
      const context=this.context;
      try {
        if(this.resumePending) await this.resumePending;
        if(context.state!=='running') { this.resumePending=context.resume();await this.resumePending; }
        if(this.context!==context || !this.visible || !this.settings.masterSound || this.stopped) return;
        const running=context.state==='running';
        this.publish({enabled:running,needsGesture:!running});
      } catch { this.publish({enabled:false,needsGesture:true}); }
      finally { this.resumePending=null; }
    } else this.publish({enabled:Boolean(this.synth),needsGesture:false});
    this.updateGains();this.syncMusic();
  };
  speak(text:string, rate:number | undefined, owner:symbol, override?:{voiceURI:string;volume:number}) {
    if(!this.settings.masterSound || !this.settings.narration || this.settings.speechVolume===0) {
      this.publish({error:'Voice is turned off. You can turn it on in Audio Settings.'}); return;
    }
    const selected=this.snapshot.voices.find(v => v.voiceURI===(override?.voiceURI ?? this.settings.voiceURI)) ?? this.snapshot.voices.find(v => v.voiceURI===this.snapshot.selectedVoiceURI);
    if(!this.synth || !selected || typeof SpeechSynthesisUtterance!=='function') {
      this.stopSpeech();
      this.publish({status:'error',error:'Audio is unavailable in this browser. The teacher can open the script and read it aloud.',speaking:'',owner:null});return;
    }
    const chunks=speechChunks(text); if(!chunks.length) return;
    const now=Date.now();
    if(this.snapshot.speaking===text && this.snapshot.owner===owner && now-this.lastSpeechAt<300) return;
    this.stopSpeech();this.lastSpeechAt=now;
    void this.enable();
    const token=this.token;
    this.publish({status:'playing',speaking:text,owner,error:''});this.updateGains();
    const playChunk=(index:number) => {
      if(token!==this.token) return;
      const chunk=chunks[index];
      if(!chunk) { this.finish(token,'finished');return; }
      try {
      const utterance=new SpeechSynthesisUtterance(chunk); this.utterance=utterance;
      utterance.voice=selected;utterance.lang=selected.lang;
      utterance.rate=(rate ?? rateValues[this.settings.speechRate]) * (rate===undefined ? 1 : rateValues[this.settings.speechRate]/0.85);
      utterance.volume=Math.min(1,Math.max(0,(override?.volume ?? this.settings.speechVolume)/100));
      utterance.onstart=() => {if(token===this.token) this.publish({status:'playing'});};
      utterance.onend=() => {if(token!==this.token) return;this.detachUtterance();playChunk(index+1);};
      utterance.onerror=event => {if(token!==this.token) return;this.finish(token,'error',event.error==='canceled' || event.error==='interrupted' ? '' : 'The voice could not play. Try another English voice, or let your teacher read aloud.');};
      this.armWatchdog(token,chunk,utterance.rate);
      this.synth?.speak(utterance);
      } catch { this.finish(token,'error','The voice could not play. Your teacher can read aloud.'); }
    };
    playChunk(0);
  }
  private armWatchdog(token:number,text:string,rate:number) {
    if(this.watchdog) clearTimeout(this.watchdog);
    this.watchdog=setTimeout(() => { if(token===this.token) { this.stopSpeech();this.publish({status:'error',error:'Playback stopped safely. Try Replay, or ask your teacher to read aloud.'}); } },Math.max(15000,text.length*150/Math.max(rate,0.5)+6000));
  }
  private detachUtterance() {
    if(this.watchdog) clearTimeout(this.watchdog);this.watchdog=null;
    if(this.utterance) {this.utterance.onstart=null;this.utterance.onend=null;this.utterance.onerror=null;}this.utterance=null;
  }
  private finish(token:number,status:SpeechStatus,error='') {
    if(token!==this.token) return;
    this.detachUtterance();this.publish({status,speaking:'',owner:null,error});this.updateGains();
  }
  stopSpeech=(owner?:symbol) => {
    if(owner && this.snapshot.owner!==owner) return;
    this.token++;this.detachUtterance();
    try { this.synth?.cancel(); } catch { /* Keep the UI usable. */ }
    if(this.snapshot.speaking || this.snapshot.status!=='idle') this.publish({speaking:'',owner:null,status:'idle',error:''});
    this.updateGains();
  };
  pauseSpeech=() => {
    if(!this.snapshot.speaking) return;
    try {this.synth?.pause();if(this.watchdog) clearTimeout(this.watchdog);this.watchdog=null;this.publish({status:'paused'});} catch {this.stopSpeech();}
  };
  resumeSpeech=() => {
    if(this.snapshot.status!=='paused') return;
    try { this.synth?.resume();this.publish({status:'playing'});if(this.utterance) this.armWatchdog(this.token,this.utterance.text,this.utterance.rate); } catch { this.stopSpeech(); }
  };
  stopAll=() => {
    this.stopSpeech();this.stopped=true;this.stopMusic();this.ramp(this.effectsBus?.gain,0,0.08);
    for(const node of [...this.nodes]) {try {node.stop();} catch { /* Already ended. */ }}
  };
  private visibility=() => {
    this.visible=document.visibilityState!=='hidden';
    if(!this.visible) {
      this.stopAll();this.activated=false;this.publish({enabled:false,needsGesture:true});
      void this.context?.suspend().catch(() => {});
    }
  };
  private ramp(param:AudioParam | undefined,value:number,seconds:number) {
    if(!param || !this.context) return;
    const now=this.context.currentTime;
    try { param.cancelScheduledValues(now);param.setValueAtTime(param.value,now);param.linearRampToValueAtTime(value,now+seconds); } catch { /* Closed or unavailable contexts never block controls. */ }
  }
  private updateGains() {
    const enabled=this.settings.masterSound && this.visible && !this.stopped;
    const voiceLevel=this.settings.speechVolume/100;
    // Hard ceiling keeps music below narration even when its slider is high.
    const music=enabled && this.settings.music ? Math.min(this.settings.volume/100,voiceLevel*0.32,0.3)*(this.snapshot.speaking ? 0.15 : 1) : 0;
    this.ramp(this.musicBus?.gain,music,0.3);
    this.ramp(this.effectsBus?.gain,enabled && this.settings.soundEffects ? this.settings.effectsVolume/100 : 0,0.08);
  }
  private syncMusic() {
    const active=this.settings.masterSound && this.settings.music && this.visible && this.activated && !this.stopped && this.context?.state==='running';
    if(!active) {this.stopMusic();return;}
    if(this.interval) return;
    this.nextNote=this.context?.currentTime ?? 0;
    this.interval=setInterval(this.scheduleMusic,100);this.scheduleMusic();
  }
  private stopMusic() {
    if(this.interval) clearInterval(this.interval);this.interval=null;
    for(const node of [...this.musicNodes]) {try {node.stop((this.context?.currentTime ?? 0)+0.1);} catch { /* Already stopped. */ }}
    this.musicNodes.clear();
  }
  private scheduleMusic=() => {
    const context=this.context;if(!context || context.state!=='running') return;
    if(this.nextNote>context.currentTime+0.15) return;
    const start=Math.max(this.nextNote,context.currentTime+0.02);
    const bus=this.sceneBuses.get(this.scene);if(!bus) return;
    const frequency=melodies[this.scene][this.note%8] ?? 261.63;
    this.tone(frequency,start,1.7,0.1,bus,true);
    if(this.note%4===0) this.tone(frequency/2,start,2.8,0.045,bus,true);
    this.note++;this.nextNote=start+(this.scene==='boss' ? 0.72 : 1.1);
  };
  private tone(frequency:number,start:number,duration:number,level:number,bus:GainNode,music=false) {
    const context=this.context;if(!context) return;
    let oscillator: OscillatorNode | null = null;
    let envelope: GainNode | null = null;
    try {
    oscillator=context.createOscillator();envelope=context.createGain();
    oscillator.type='sine';oscillator.frequency.value=frequency;
    envelope.gain.setValueAtTime(0,start);envelope.gain.linearRampToValueAtTime(level,start+Math.min(0.08,duration/4));envelope.gain.exponentialRampToValueAtTime(0.0001,start+duration);
    oscillator.connect(envelope);envelope.connect(bus);this.nodes.add(oscillator);if(music) this.musicNodes.add(oscillator);
    const node=oscillator, gain=envelope;
    oscillator.onended=() => { node.disconnect();gain.disconnect();this.nodes.delete(node);this.musicNodes.delete(node); };
    oscillator.start(start);oscillator.stop(start+duration+0.03);
    } catch {
      if (oscillator) { try { oscillator.stop(); oscillator.disconnect(); } catch { /* Unstarted node. */ } this.nodes.delete(oscillator);this.musicNodes.delete(oscillator); }
      envelope?.disconnect();
    }
  }
  effect=(effect:SoundEffect) => {
    if(!this.settings.masterSound || !this.settings.soundEffects || !this.visible || !this.activated || this.stopped || this.context?.state!=='running') return;
    const now=Date.now();if(now-this.lastEffectAt<120) return;this.lastEffectAt=now;
    const bus=this.effectsBus;if(!bus) return;
    effects[effect].forEach((frequency,index) => this.tone(frequency,(this.context?.currentTime ?? 0)+index*0.11,0.22,0.12,bus));
  };
  diagnostics=() => ({ contextState:this.context?.state ?? 'not-initialized', musicLoops:this.interval ? 1 : 0, activeNodes:this.nodes.size, scene:this.scene, speechStatus:this.snapshot.status });
  dispose() {
    this.stopAll();if(this.voiceRetry) clearTimeout(this.voiceRetry);this.voiceRetry=null;
    this.synth?.removeEventListener('voiceschanged',this.refreshVoices);
    if(typeof document!=='undefined') {document.removeEventListener('pointerdown',this.gesture,true);document.removeEventListener('keydown',this.gesture,true);document.removeEventListener('visibilitychange',this.visibility);}
    void this.context?.close().catch(() => {});this.context=null;this.musicBus=null;this.effectsBus=null;this.sceneBuses.clear();this.nodes.clear();this.musicNodes.clear();this.synth=null;this.activated=false;this.stopped=false;this.resumePending=null;this.snapshot=emptySnapshot;this.settings=defaultAudioSettings();
  }
}
export const classroomAudio=new ClassroomAudioManager();
