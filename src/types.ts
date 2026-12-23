export type Role = 'professor' | 'researcher' | 'admin';
export type ProjectStatus = '계획' | '진행 중' | '검토 중' | '완료';
export interface Project { id: string; title: string; description: string; lead: string; members: number; progress: number; due: string; status: ProjectStatus; roomId?:string; startDate?:string; memberIds?:string[]; }
export interface Task { id: string; title: string; projectId: string; due: string; done: boolean; assignee: string; }
export interface Note { id: string; projectId: string; title: string; date: string; content: string; result: string; issue: string; nextPlan: string; author: string; }
export interface Schedule { id: string; type: '학회'|'논문'|'특허'|'회의'|'장비'; title: string; date: string; location?: string; }
export interface Output { id: string; title: string; type: string; date: string; projectId: string; authors: string; }
export type Priority = '높음' | '보통' | '낮음';
export type PersonalTaskStatus = '예정' | '진행 중' | '완료' | '완료 요청';
export type ReviewStatus='검토 전'|'검토 대기'|'수정 요청'|'승인 완료';
export interface PersonalTask { id:string; projectTaskId?:string; ownerId:string; roomId?:string; title:string; description:string; projectId?:string; priority:Priority; startDate:string; dueDate:string; status:PersonalTaskStatus; progress:number; reviewStatus:ReviewStatus; progressUpdatedBy?:string; progressUpdatedAt?:string; submittedAt?:string; reviewedBy?:string; reviewedAt?:string; professorFeedback?:string; assignedBy?:string; sharedWithProfessor?:boolean; archivedAt?:string; attachmentName?:string; }
export interface PortfolioItem { id:string; ownerId:string; category:string; title:string; description:string; startDate:string; endDate:string; skills:string[]; featured:boolean; isPublic:boolean; source?:'project'|'output'|'task'|'manual'; link?:string; }
export interface DemoAccount { id:string; name:string; email:string; role:'professor'|'researcher'; field:string; avatar:string; lastActive:string; }
export type RoomType='대학원생'|'4학년'|'연구 프로젝트'|'기타';
export interface LabRoom { id:string; labId:string; name:string; description:string; type:RoomType; isPublic:boolean; requiresApproval:boolean; archivedAt?:string; }
export interface RoomMember { roomId:string; userId:string; status:'active'|'pending'; joinedAt:string; }
export interface RoomInvitation { id:string; roomId:string; token:string; code:string; expiresAt:string; maxUses:number; usedCount:number; revokedAt?:string; }
export interface Announcement { id:string; roomId:string; authorId:string; title:string; body:string; createdAt:string; }
export interface Feedback { id:string; roomId:string; studentId:string; professorId:string; body:string; createdAt:string; }
export type EntityType='project'|'task'|'note'|'output'|'portfolio';
export interface Comment { id:string; entityType:EntityType; entityId:string; authorId:string; body:string; parentId?:string; createdAt:string; updatedAt?:string; }
export interface ProgressHistory { id:string; entityType:'project'|'task'; entityId:string; userId:string; previousValue:number; value:number; createdAt:string; }
export interface AppNotification { id:string; userId:string; type:string; title:string; body:string; route:string; createdAt:string; readAt?:string; }
export type AssignmentMode='random'|'balanced';
export interface ProjectTask { id:string; projectId:string; roomId:string; title:string; description:string; priority:Priority; estimatedWorkload:number; dueDate:string; createdBy:string; }
export interface TaskAssignment { id:string; taskId:string; studentId:string; assignedBy:string; assignedAt:string; version:number; }
export type TransferType='handover'|'swap';
export type TransferPeerStatus='pending'|'accepted'|'rejected';
export type TransferProfessorStatus='pending'|'approved'|'rejected'|'not_ready';
export interface TaskTransferRequest { id:string; projectId:string; taskId:string; swapTaskId?:string; requesterId:string; recipientId:string; type:TransferType; reason:string; peerStatus:TransferPeerStatus; professorStatus:TransferProfessorStatus; assignmentVersion:number; swapAssignmentVersion?:number; professorId?:string; professorReason?:string; createdAt:string; processedAt?:string; }
export interface TaskTransferHistory { id:string; requestId:string; taskId:string; fromStudentId:string; toStudentId:string; swapTaskId?:string; approvedBy:string; createdAt:string; }
export interface LabEvent { id:string; ownerId:string; roomId?:string; projectId?:string; type:string; title:string; date:string; time?:string; location?:string; attendees:string[]; archivedAt?:string; }
