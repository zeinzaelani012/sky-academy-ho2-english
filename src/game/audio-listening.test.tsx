import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { SoundSonar } from './sound-sonar';
import { engineStages } from './stages';
import { classroomAudio } from './audio-manager';
import { defaultAudioSettings } from './audio-settings';
import { freshApp, projectState } from './profiles';
vi.mock('./listening-script',()=>({openListeningScript:vi.fn(()=>true)}));
import { openListeningScript } from './listening-script';
const speech={voices:[],available:true,speaking:'',error:'',paused:false,status:'idle' as const,speak:vi.fn(),stop:vi.fn(),pause:vi.fn(),resume:vi.fn()};
afterEach(()=>{cleanup();vi.clearAllMocks();classroomAudio.dispose();});
function sonar(teacherMode=false,available=true){
 const task=engineStages[5]?.tasks.core[0];if(!task)throw new Error('Missing listening task');
 const onChoose=vi.fn(),onCheck=vi.fn(),onRequestTeacher=vi.fn();
 render(<SoundSonar task={task} number={1} art={{src:'test.jpg',alt:'Listening Lake'}} speech={{...speech,available}} options={[task.answer,...(task.distractors ?? [])]} chosen={task.answer} status="idle" onChoose={onChoose} onCheck={onCheck} container={null} easy={false} teacherMode={teacherMode} difficultyLabel="Core A2" onRequestTeacher={onRequestTeacher} />);
 return {task,onChoose,onCheck,onRequestTeacher};
}
it('Play reads the intended script and never checks, grades or selects an answer',()=>{
 const {task,onChoose,onCheck}=sonar();
 fireEvent.click(screen.getByRole('button',{name:'Play Audio'}));
 expect(speech.speak).toHaveBeenCalledWith(task.script,undefined);
 expect(onChoose).not.toHaveBeenCalled();expect(onCheck).not.toHaveBeenCalled();
});
it('fallback script requests Teacher Mode and never exposes the script before permission',()=>{
 const {onRequestTeacher}=sonar(false,false);
 fireEvent.click(screen.getByRole('button',{name:'Open Listening Script'}));
 expect(onRequestTeacher).toHaveBeenCalledOnce();expect(openListeningScript).not.toHaveBeenCalled();
});
it('Teacher Mode opens an escaped local document with real difficulty, never alters scoring',()=>{
 const {task,onCheck}=sonar(true);
 fireEvent.click(screen.getByRole('button',{name:'Open Listening Script'}));
 expect(openListeningScript).toHaveBeenCalledWith('Listening Lake — Sound Sonar · Stage 5',1,task.script,'Core A2');
 expect(onCheck).not.toHaveBeenCalled();
});
it('absent speech support leaves all answer controls usable',()=>{
 const {task,onChoose,onCheck}=sonar(false,false);
 expect(screen.getByRole('button',{name:'Play Audio'})).toBeDisabled();
 fireEvent.click(screen.getByRole('button',{name:task.answer}));
 fireEvent.click(screen.getByRole('button',{name:'Check Answer'}));
 expect(onChoose).toHaveBeenCalledWith(task.answer);expect(onCheck).toHaveBeenCalledOnce();
});
it('muting voice and sound never changes classroom records',()=>{
 const state=projectState(freshApp());const before=JSON.stringify(state);
 classroomAudio.configure({...defaultAudioSettings(),masterSound:false});classroomAudio.speak('Please bring a notebook.',undefined,Symbol('listening'));
 expect(JSON.stringify(state)).toBe(before);
});
