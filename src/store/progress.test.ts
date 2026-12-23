import {beforeEach,describe,expect,it} from 'vitest';
import {useLabStore} from './useLabStore';

describe('task progress permissions',()=>{
 beforeEach(()=>useLabStore.setState({personalTasks:useLabStore.getInitialState().personalTasks,notifications:[],progressHistory:[]}));
 it('assigned student can update progress',()=>{useLabStore.getState().loginAsDemo('student-1');const result=useLabStore.getState().updateTaskProgress('pt1',68,'student-1');expect(result.ok).toBe(true);expect(useLabStore.getState().personalTasks.find(t=>t.id==='pt1')?.progress).toBe(68)});
 it('assigning professor cannot update student progress',()=>{useLabStore.getState().loginAsDemo('prof-1');const before=useLabStore.getState().personalTasks.find(t=>t.id==='pt1')?.progress;const result=useLabStore.getState().updateTaskProgress('pt1',75,'prof-1');expect(result.ok).toBe(false);expect(useLabStore.getState().personalTasks.find(t=>t.id==='pt1')?.progress).toBe(before)});
 it('unrelated student cannot update progress',()=>{useLabStore.getState().loginAsDemo('student-2');expect(useLabStore.getState().updateTaskProgress('pt1',99,'student-2').ok).toBe(false)});
});
