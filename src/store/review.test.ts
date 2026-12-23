import {beforeEach,describe,expect,it} from 'vitest';
import {useLabStore} from './useLabStore';

describe('task completion review',()=>{
 beforeEach(()=>useLabStore.setState({personalTasks:useLabStore.getInitialState().personalTasks,notifications:[],progressHistory:[]}));
 it('student requests review and assigning professor approves without changing progress',()=>{
  useLabStore.getState().loginAsDemo('student-1');
  expect(useLabStore.getState().updateTaskProgress('pt1',100,'student-1').ok).toBe(true);
  expect(useLabStore.getState().requestTaskReview('pt1').ok).toBe(true);
  useLabStore.getState().loginAsDemo('prof-1');
  expect(useLabStore.getState().reviewTask('pt1','승인 완료','확인했습니다.').ok).toBe(true);
  expect(useLabStore.getState().personalTasks.find(t=>t.id==='pt1')).toMatchObject({progress:100,reviewStatus:'승인 완료',reviewedBy:'prof-1'});
 });
 it('student cannot approve their own task',()=>{useLabStore.getState().loginAsDemo('student-1');expect(useLabStore.getState().reviewTask('pt1','승인 완료').ok).toBe(false)});
});
