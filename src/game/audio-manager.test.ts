import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ClassroomAudioManager, englishVoices, speechChunks } from './audio-manager';
import { audioSettingsSchema, defaultAudioSettings } from './audio-settings';
import { freshApp, parseBackup, projectState, updateGame } from './profiles';
import { listeningScriptDocument } from './listening-script';

class Param {
  value=0; ramps:number[]=[];
  cancelScheduledValues(){} setValueAtTime(v:number){this.value=v;} linearRampToValueAtTime(v:number){this.value=v;this.ramps.push(v);} exponentialRampToValueAtTime(v:number){this.value=v;}
}
class Gain {gain=new Param();connect=vi.fn();disconnect=vi.fn();}
class Oscillator {frequency=new Param();type='sine';onended:(()=>void)|null=null;connect=vi.fn();disconnect=vi.fn();start=vi.fn();stop=vi.fn();}
class Context {
  static created:Context[]=[];state='suspended';currentTime=0;destination={};gains:Gain[]=[];nodes:Oscillator[]=[];
  constructor(){Context.created.push(this);}
  createGain(){const gain=new Gain();this.gains.push(gain);return gain;}
  createOscillator(){const node=new Oscillator();this.nodes.push(node);return node;}
  resume=vi.fn(async()=>{this.state='running';});suspend=vi.fn(async()=>{this.state='suspended';});close=vi.fn(async()=>{this.state='closed';});
}
class Utterance {text:string;rate=1;volume=1;lang='';voice:SpeechSynthesisVoice|null=null;onstart:((event:SpeechSynthesisEvent)=>void)|null=null;onend:((event:SpeechSynthesisEvent)=>void)|null=null;onerror:((event:SpeechSynthesisErrorEvent)=>void)|null=null;constructor(text:string){this.text=text;}}
const voice=(id:string,lang:string,defaultVoice=false) => ({voiceURI:id,name:id,lang,default:defaultVoice,localService:true} as SpeechSynthesisVoice);
let voices:SpeechSynthesisVoice[]=[];
let manager:ClassroomAudioManager;
let synth:{getVoices:()=>SpeechSynthesisVoice[];speak:ReturnType<typeof vi.fn>;cancel:ReturnType<typeof vi.fn>;pause:ReturnType<typeof vi.fn>;resume:ReturnType<typeof vi.fn>;addEventListener:ReturnType<typeof vi.fn>;removeEventListener:ReturnType<typeof vi.fn>};
const owner=Symbol('listening');
beforeEach(()=>{
 vi.useFakeTimers();Context.created=[];voices=[voice('English US','en-US',true),voice('English GB','en-GB'),voice('French','fr-FR')];
 synth={getVoices:()=>voices,speak:vi.fn(),cancel:vi.fn(),pause:vi.fn(),resume:vi.fn(),addEventListener:vi.fn(),removeEventListener:vi.fn()};
 vi.stubGlobal('speechSynthesis',synth);vi.stubGlobal('SpeechSynthesisUtterance',Utterance);vi.stubGlobal('AudioContext',Context);
 manager=new ClassroomAudioManager();manager.mount();
});
afterEach(()=>{manager.dispose();vi.unstubAllGlobals();vi.clearAllTimers();vi.useRealTimers();});
const utterance=(index=0) => {const value=synth.speak.mock.calls[index]?.[0] as Utterance|undefined;if(!value) throw new Error('No utterance');return value;};
const end=(index=0)=>utterance(index).onend?.({} as SpeechSynthesisEvent);
describe('Central classroom audio',()=>{
 it('does not create context, speech or a music loop on page load',()=>{
  manager.configure({...defaultAudioSettings(),music:true});
  expect(Context.created).toHaveLength(0);expect(synth.speak).not.toHaveBeenCalled();expect(manager.diagnostics().musicLoops).toBe(0);
 });
 it('initializes one context on a gesture and resumes after autoplay refusal',async()=>{
  await manager.enable();const context=Context.created[0];if(!context)throw new Error('No context');
  context.state='suspended';context.resume.mockRejectedValueOnce(new Error('blocked'));
  await manager.enable();expect(manager.getSnapshot().needsGesture).toBe(true);
  await manager.enable();expect(manager.getSnapshot().enabled).toBe(true);expect(Context.created).toHaveLength(1);
 });
 it('uses real English voices and stable saved selection, refreshing voiceschanged',()=>{
  manager.configure({...defaultAudioSettings(),voiceURI:'English GB'});
  expect(manager.getSnapshot().selectedVoiceURI).toBe('English GB');
  expect(manager.getSnapshot().voices.map(v=>v.lang)).toEqual(['en-US','en-GB']);
  voices=[voice('English AU','en-AU')];
  const refresh=synth.addEventListener.mock.calls[0]?.[1] as (()=>void)|undefined;refresh?.();
  expect(manager.getSnapshot().selectedVoiceURI).toBe('English AU');expect(englishVoices([voice('Arabic','ar')])).toEqual([]);
 });
 it('ten rapid Play clicks create one active voice, clean Replay restarts after throttle',()=>{
  for(let i=0;i<10;i++)manager.speak('Science is at ten.',undefined,owner);
  expect(synth.speak).toHaveBeenCalledTimes(1);expect(synth.cancel).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(301);manager.speak('Science is at ten.',undefined,owner);
  expect(synth.speak).toHaveBeenCalledTimes(2);expect(synth.cancel).toHaveBeenCalledTimes(2);
 });
 it('switching task owner cancels old speech and ignores late callbacks',()=>{
  manager.speak('Science is at ten.',undefined,owner);const late=utterance().onend;
  manager.speak('Does she have art?',undefined,Symbol('boss'));
  late?.({} as SpeechSynthesisEvent);
  expect(manager.getSnapshot().speaking).toBe('Does she have art?');expect(synth.speak).toHaveBeenCalledTimes(2);
 });
 it('long scripts chunk in order and finish without a stuck playing state',()=>{
  const text='We have science today. Please bring a notebook. Thank you.';
  manager.speak(text,undefined,owner);
  expect(utterance().text).toBe('We have science today.');end(0);
  expect(utterance(1).text).toBe('Please bring a notebook.');end(1);end(2);
  expect(manager.getSnapshot().status).toBe('finished');expect(manager.getSnapshot().speaking).toBe('');
  expect(speechChunks('word '.repeat(200)).every(chunk=>chunk.length<=220)).toBe(true);
 });
 it('mute master immediately cancels speech and stops music without another context',async()=>{
  const settings={...defaultAudioSettings(),music:true};manager.configure(settings);await manager.enable();
  manager.speak('English class.',undefined,owner);manager.configure({...settings,masterSound:false});
  expect(manager.getSnapshot().speaking).toBe('');expect(manager.diagnostics().musicLoops).toBe(0);expect(Context.created).toHaveLength(1);
 });
 it('ducks music during narration and restores smoothly on end',async()=>{
  manager.configure({...defaultAudioSettings(),music:true});await manager.enable();
  const music=Context.created[0]?.gains[0];if(!music)throw new Error('No music gain');
  const before=music.gain.value;manager.speak('English class.',undefined,owner);
  expect(music.gain.value).toBeLessThan(before);end();expect(music.gain.value).toBe(before);
 });
 it('scene changes keep one scheduler and crossfade without duplicate contexts',async()=>{
  manager.configure({...defaultAudioSettings(),music:true});await manager.enable();
  for(const scene of ['stage','boss','celebration','map'] as const)manager.setScene(scene);
  expect(manager.diagnostics().musicLoops).toBe(1);expect(Context.created).toHaveLength(1);
  expect(Context.created[0]?.gains[2]?.gain.ramps).toContain(1);
  manager.configure(defaultAudioSettings());expect(manager.diagnostics().musicLoops).toBe(0);
 });
 it('sound effects throttle ten repeated hits and never run when disabled',async()=>{
  await manager.enable();for(let i=0;i<10;i++)manager.effect('boss-hit');
  expect(Context.created[0]?.nodes).toHaveLength(2);
  manager.configure({...defaultAudioSettings(),soundEffects:false});vi.advanceTimersByTime(200);manager.effect('victory');expect(Context.created[0]?.nodes).toHaveLength(2);
 });
 it('voice failure and missing voices preserve all learning records',()=>{
  const app=freshApp();const before=JSON.stringify(app.profiles);
  voices=[];manager.refreshVoices();manager.speak('English class.',undefined,owner);
  expect(manager.getSnapshot().status).toBe('error');expect(synth.speak).not.toHaveBeenCalled();
  expect(JSON.stringify(app.profiles)).toBe(before);
 });
 it('handles errors and watchdog timeout with a usable stopped state',()=>{
  manager.speak('English class.',undefined,owner);utterance().onerror?.({error:'synthesis-failed'} as SpeechSynthesisErrorEvent);
  expect(manager.getSnapshot().status).toBe('error');expect(manager.getSnapshot().speaking).toBe('');
  manager.speak('Math class.',undefined,owner);vi.advanceTimersByTime(30000);
  expect(manager.getSnapshot().speaking).toBe('');expect(manager.getSnapshot().error).toContain('Playback stopped safely');
 });
 it('hiding page stops voice and music, return waits for a gesture',async()=>{
  manager.configure({...defaultAudioSettings(),music:true});await manager.enable();manager.speak('English class.',undefined,owner);
  Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'});document.dispatchEvent(new Event('visibilitychange'));
  expect(manager.getSnapshot().speaking).toBe('');expect(manager.diagnostics().musicLoops).toBe(0);
  Object.defineProperty(document,'visibilityState',{configurable:true,value:'visible'});document.dispatchEvent(new Event('visibilitychange'));
  expect(manager.diagnostics().musicLoops).toBe(0);await manager.enable();expect(manager.diagnostics().musicLoops).toBe(1);
 });
 it('unavailable speech API does not create an utterance or affect answers',()=>{
  manager.dispose();vi.stubGlobal('speechSynthesis',undefined);manager.mount();manager.speak('English class.',undefined,owner);
  expect(manager.getSnapshot().available).toBe(false);expect(manager.getSnapshot().speaking).toBe('');expect(manager.getSnapshot().status).toBe('error');
 });
 it('English voice removal cancels active narration before reporting fallback',()=>{
  manager.speak('English class.',undefined,owner);voices=[];manager.refreshVoices();manager.speak('Math class.',undefined,owner);
  expect(manager.getSnapshot().speaking).toBe('');expect(synth.cancel).toHaveBeenCalledTimes(2);
 });
 it('cleans listeners, callbacks and context when the last audio consumer leaves',()=>{
  manager.speak('English class.',undefined,owner);const late=utterance().onend;manager.dispose();late?.({} as SpeechSynthesisEvent);
  expect(synth.removeEventListener).toHaveBeenCalledWith('voiceschanged',expect.any(Function));expect(manager.diagnostics().activeNodes).toBe(0);expect(manager.getSnapshot().speaking).toBe('');
 });
});
describe('Audio settings and script safety',()=>{
 it('roundtrips all audio preferences without putting them in or resetting progress',()=>{
  const app=freshApp();const updated=updateGame(app,s=>({...s,masterSound:false,narration:false,music:true,soundEffects:false,voiceURI:'English GB',speechVolume:65,volume:18,effectsVolume:12,speechRate:'slow'}));
  const restored=parseBackup(JSON.stringify(updated));expect(restored.profiles).toEqual(app.profiles);expect(restored.settings).toEqual(updated.settings);expect(restored.profiles[0]?.progress.core).not.toHaveProperty('masterSound');
 });
 it('old backups retain voice/volume while receiving safe defaults for new fields',()=>{
  const old=JSON.parse(JSON.stringify(freshApp()));for(const key of ['masterSound','narration','soundEffects','effectsVolume','speechRate'])delete old.settings[key];old.settings.volume=35;old.settings.voiceURI='saved-device-voice';
  const restored=parseBackup(JSON.stringify(old));expect(restored.settings.masterSound).toBe(true);expect(restored.settings.speechRate).toBe('normal');expect(restored.settings.volume).toBe(35);expect(restored.settings.voiceURI).toBe('saved-device-voice');
 });
 it('rejects invalid volumes and rates without mutation',()=>{
  expect(audioSettingsSchema.safeParse({...defaultAudioSettings(),volume:101}).success).toBe(false);
  expect(audioSettingsSchema.safeParse({...defaultAudioSettings(),speechRate:'turbo'}).success).toBe(false);
  expect(projectState(freshApp()).effectsVolume).toBe(25);
 });
 it('teacher script includes stage, task, real difficulty and escaped lesson text only',()=>{
  const doc=listeningScriptDocument('Listening Lake · Stage 5',4,'Bring <script>bad</script> today.','Core A2');
  expect(doc).toContain('Core A2');expect(doc).toContain('Stage 5');expect(doc).toContain('Task 4');expect(doc).toContain('window.print()');expect(doc).toContain('&lt;script&gt;');expect(doc).not.toContain('<script>bad');expect(doc).not.toContain('pinHash');
 });
});
