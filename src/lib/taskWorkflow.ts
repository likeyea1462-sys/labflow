import {PersonalTask,ProjectTask,TaskAssignment} from '../types';

export type AssignmentPreview={taskId:string;studentId:string};

export function buildAssignmentPreview(tasks:ProjectTask[],studentIds:string[],mode:'random'|'balanced',current:PersonalTask[],random:()=>number=Math.random):AssignmentPreview[]{
 if(!studentIds.length) return [];
 if(mode==='random') return tasks.map(task=>({taskId:task.id,studentId:studentIds[Math.floor(random()*studentIds.length)]}));
 const load=Object.fromEntries(studentIds.map(id=>[id,current.filter(t=>t.ownerId===id&&t.status!=='완료'&&!t.archivedAt).length]));
 return [...tasks].sort((a,b)=>b.estimatedWorkload-a.estimatedWorkload).map(task=>{
  const studentId=studentIds.reduce((best,id)=>load[id]<load[best]?id:best,studentIds[0]); load[studentId]+=task.estimatedWorkload; return {taskId:task.id,studentId};
 });
}

export function assignmentFor(assignments:TaskAssignment[],taskId:string){return assignments.find(a=>a.taskId===taskId)}
