import { z } from 'zod';
export const audioSettingsSchema = z.object({
  masterSound: z.boolean().default(true),
  narration: z.boolean().default(true),
  music: z.boolean().default(false),
  soundEffects: z.boolean().default(true),
  voiceURI: z.string().max(500).default(''),
  speechVolume: z.number().min(0).max(100).default(80),
  volume: z.number().min(0).max(100).default(20),
  effectsVolume: z.number().min(0).max(100).default(25),
  speechRate: z.enum(['slow','normal','fast']).default('normal'),
});
export type AudioSettings = z.infer<typeof audioSettingsSchema>;
export const defaultAudioSettings = (): AudioSettings => audioSettingsSchema.parse({});
export function audioPreferences(value: AudioSettings): AudioSettings {
  const { masterSound, narration, music, soundEffects, voiceURI, speechVolume, volume, effectsVolume, speechRate } = value;
  return { masterSound, narration, music, soundEffects, voiceURI, speechVolume, volume, effectsVolume, speechRate };
}
