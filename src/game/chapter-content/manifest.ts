import { difficulties, lessons, type Difficulty } from '../content';
import { engineStages, stageActivityId, type StageDefinition, type StageTask } from '../stages';
import { bossTasks, bossSkills } from '../boss-tasks';
import { BOSS_DAMAGE, BOSS_MAX_HP, BOSS_TASK_COUNT, FINAL_SEAL_ITEM } from '../boss-progress';
import { chapterMap, narrativeArt, stageArt, bossArt, type Illustration } from '../illustrations';
import { vocabulary, stageVocabulary } from '../vocabulary';
import { languageGuide } from '../language-guide';
import { canDoGoals, epiloguePanels } from '../chapter';
import { powerUps, achievements } from '../rewards';

export const speakingRubric = {
  id: 'ch1-speaking-rubric', assessment: 'teacher' as const,
  criteria: ['Clarity', 'Target language', 'Completeness'],
  ratings: [{ label: 'Nailed it', points: 3 }, { label: 'Good', points: 2 }, { label: 'Try Again', points: 0 }],
};
export const writingRubric = {
  id: 'ch1-writing-rubric', assessment: 'teacher' as const,
  criteria: ['Task completion', 'Grammar use', 'Organization', 'Capitalization / punctuation'],
};
export interface ChapterTask extends StageTask {
  id: string;
  stageId: number;
  difficulty: Difficulty;
  type: string;
  /** Save keys deliberately remain unchanged; content IDs are not progress keys. */
  progressId: string;
  scriptId: string | null;
  assetIds: string[];
  rubricId: string | null;
}
export interface ChapterStage {
  id: string;
  order: number;
  nextId: string;
  metadata: (typeof lessons)[number];
  definition: Omit<StageDefinition, 'tasks'> & { tasks: Record<Difficulty, ChapterTask[]> };
  openingId: string;
  closingId: string;
  assetId: string;
  vocabularyIds: string[];
}
export interface ChapterNarrative {
  id: string;
  assetId: string;
  paragraphs: readonly string[];
}
export const chapterPrologue = {
  title: 'Welcome to the sky.',
  paragraphs: [
    'High above the clouds, the academy’s class timetable has broken into glowing pieces from its brass projector. The teacher and classmates need your team’s help to put the school day back in order.',
    'Meet Amina, Leo, Mei, and Yusuf. Together, you’ll explore eight learning islands, share your ideas, and help the academy’s clockwork observatory get ready for the end-of-day celebration.',
  ],
};
const taskId = (difficulty: Difficulty, stage: number | 'boss', index: number) =>
  `ch1-${difficulties.find(d => d.id === difficulty)?.level.toLowerCase()}-${stage === 'boss' ? 'boss' : `s${stage}`}-task${String(index + 1).padStart(2, '0')}`;
const assets: Record<string, Illustration> = {
  'ch1-map': chapterMap,
  ...Object.fromEntries(Object.entries(narrativeArt).map(([key, art]) => [`ch1-art-${key}`, art])),
  ...Object.fromEntries(Object.entries(stageArt).map(([key, art]) => [`ch1-art-s${key}`, art])),
  ...Object.fromEntries(Object.entries(bossArt).map(([key, art]) => [`ch1-art-boss-${key}`, art])),
  ...Object.fromEntries(vocabulary.map(v => [`ch1-vocab-${v.id}`, { src: v.image, alt: v.alt }])),
};
const scripts: Record<string, { id: string; taskId: string; difficulty: Difficulty; text: string }> = {};
const narratives: ChapterNarrative[] = [
  { id: 'ch1-prologue', assetId: 'ch1-art-prologue', paragraphs: chapterPrologue.paragraphs },
  { id: 'ch1-boss-approach', assetId: 'ch1-art-approach', paragraphs: ['Restore the final timetable in Muddle Observatory.'] },
  ...epiloguePanels.map((panel, index) => ({ id: `ch1-epilogue-${index + 1}`, assetId: 'ch1-art-epilogue', paragraphs: [panel.easy, panel.core, panel.challenging] })),
];
const stages: ChapterStage[] = lessons.map(metadata => {
  const source = engineStages[metadata.id];
  if (!source) throw new Error(`Missing Chapter 1 stage ${metadata.id}`);
  const banks = Object.fromEntries(difficulties.map(({ id: difficulty }) => [difficulty, source.tasks[difficulty].map((task, index): ChapterTask => {
    const id = taskId(difficulty, source.id, index);
    const scriptId = task.script ? `${id}-script` : null;
    if (scriptId && task.script) scripts[scriptId] = { id: scriptId, taskId: id, difficulty, text: task.script };
    const pictureIds = source.mechanic === 'picture-pack' ? [task.answer, ...(task.distractors ?? [])] : [];
    return { ...task, id, stageId: source.id, difficulty, progressId: stageActivityId(source.id, index),
      type: task.phonics ? `phonics:${task.phonics.mode}` : task.writing ? task.writing.open ? 'writing:open' : 'writing:structured' : task.kind ?? source.mechanic,
      scriptId, assetIds: [...pictureIds, ...(task.support ?? [])].map(v => `ch1-vocab-${v}`),
      rubricId: source.mechanic === 'role-play-spotlight' ? speakingRubric.id : task.writing?.open ? writingRubric.id : null,
    };
  })])) as Record<Difficulty, ChapterTask[]>;
  const openingId = `ch1-s${source.id}-opening`, closingId = `ch1-s${source.id}-closing`, assetId = `ch1-art-s${source.id}`;
  narratives.push({ id: openingId, assetId, paragraphs: source.opening }, { id: closingId, assetId, paragraphs: source.closing });
  return { id: `ch1-s${source.id}`, order: source.id, nextId: source.id < 8 ? `ch1-s${source.id + 1}` : 'ch1-boss',
    metadata, definition: { ...source, tasks: banks }, openingId, closingId, assetId, vocabularyIds: stageVocabulary[source.id] ?? [] };
});
const bossBanks = Object.fromEntries(difficulties.map(({ id: difficulty }) => [difficulty, bossTasks[difficulty].map((task, index) => {
  const contentId = taskId(difficulty, 'boss', index);
  const scriptId = task.script ? `${contentId}-script` : null;
  if (scriptId && task.script) scripts[scriptId] = { id: scriptId, taskId: contentId, difficulty, text: task.script };
  return { ...task, contentId, stageId: 'ch1-boss' as const, difficulty, scriptId,
    rubricId: task.kind === 'speaking' ? speakingRubric.id : null };
})])) as Record<Difficulty, (typeof bossTasks.easy[number] & { contentId: string; stageId: 'ch1-boss'; difficulty: Difficulty; scriptId: string | null; rubricId: string | null })[]>;

/** Local composition root. Source modules author content once; screens use this manifest. */
export const chapterOne = {
  id: 'ch1', version: 1, title: 'My Classes', unit: 'Hang Out 2 · Unit 4',
  difficulties, learningGoals: canDoGoals, stages, narratives, scripts, assets,
  vocabulary, languageGuide, prologue: chapterPrologue,
  boss: { id: 'ch1-boss', nextId: 'ch1-epilogue-1', tasks: bossBanks, skills: bossSkills,
    maxHP: BOSS_MAX_HP, damage: BOSS_DAMAGE, taskCount: BOSS_TASK_COUNT, sealItem: FINAL_SEAL_ITEM,
    narrativeId: 'ch1-boss-approach', assetIds: ['ch1-art-boss-full', 'ch1-art-boss-rage', 'ch1-art-boss-low'] },
  epilogue: epiloguePanels, canDo: canDoGoals,
  completion: { id: 'ch1-complete', reflectionId: 'ch1-can-do', certificateId: 'ch1-certificate',
    narrativeIds: epiloguePanels.map((_, i) => `ch1-epilogue-${i + 1}`) },
  rubrics: [speakingRubric, writingRubric] as const, rewards: { powerUps, achievements },
};
export type ChapterManifest = typeof chapterOne;
export const chapterStageDefinitions: Record<number, ChapterStage['definition']> = Object.fromEntries(stages.map(stage => [stage.order, stage.definition]));
export const chapterLessons = stages.map(stage => stage.metadata);
export const chapterBossTasks = chapterOne.boss.tasks;
