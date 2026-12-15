/** Synthetic integration contract. Production identity, network/auth and rollout are separate. */
export type Discipline='drawing'|'phonetics'|'yoga'|'gymnastics'|'dance'|'music'|'football'|'chess'|'maths'|'storytelling'|'ART'|'LIT'|'YOG'|'GYM'|'DAN'|'MUS'|'FTB'|'CHS'|'MAT'|'COM';
export type Observation='introduced'|'attempted'|'demonstrated'|'not_observed'|'declined'|'absent';
export type Support='none'|'verbal_cue'|'visual_cue'|'demonstration'|'physical_assistance'|'unknown';
export type Context={discipline:Discipline;age?:3|4|5|6|7|8;minutes?:number;perWeek?:number;entryLevel?:'L0'|'L1'|'L2'|'L3';goalIds?:string[];equipment?:string[];qualifiedCoach?:boolean;adultPresent?:boolean};
export type DraftObservation={criterionId:string;curriculumVersion:string;sessionId:string;context:string;at:string;observation:Observation;support:Support;replacesId?:string};
type BaseCommand={operationId:string;recordId:string;childId:string};
export type Command=BaseCommand&({type:'draft';observation:DraftObservation}|{type:'confirm';parentShared:boolean}|{type:'retract';observation:{replacementId:string}}|{type:'change_sharing';observation:{replacementId:string};parentShared:boolean});
export type Receipt={operationId:string;recordId:string;status:'pending'|'confirmed'|'retracted';revision:number};
export type EvidencePoint={evidenceId:string;at:string;sessionId:string;observation:Observation;support:Support;source:'coach'|'parent';context:string};
export type Progress={criterionId:string;skill:string;curriculumVersion:string;title:string;state:'not_yet_observed'|'introduced_or_attempted'|'demonstrated_independently'|'demonstrated_with_support';evidenceIds:string[];latestDemonstration:string|null;source:'coach'|'parent'|null;comparison:'less_support'|'mixed_support'|null;timeline:EvidencePoint[]};
export type Activity={id:string;skill:string;title:string;minAge:number;maxAge:number;minutes:number;context:'coach'|'parent'|'child_directed';equipment:string[];targets:string[];steps:string[];adaptation?:string;observationCaveat?:string;reviewRequired:true};
export type Session={week:number;slot:number;goalId:string;title:string;objective:string;activity:Activity|null;activityStatus:string;plannedOnly:true;observationPrompt:string;lesson:Record<string,unknown>|null};
export type Target={id:string;strand:string;level:string;title:string;criterionId:string;observation:string;adaptation:string;caveat:string;state:Progress['state'];evidenceIds:string[];relatedEvidenceIds:string[];nextAction:string};
export type Insight={skill:string;kind:'reduced_support'|'mixed_evidence';text:string;evidenceIds:string[];source:'coach'|'parent'};
export type CrossSkill={domain:string;text:string;examples:{skill:string;criterion:string;evidenceId:string;source:'coach'|'parent'}[]};
export type SkillBase={discipline:Discipline;skill:string;curriculumVersion:string;progress:Progress[];insights:Insight[];milestones:{id:string;skill:string;criteria:{id:string;state:Progress['state']}[];status:'not_assessed_as_complete';reason:string}[];missing:string[]};
export type CoachSkill=SkillBase&{roadmap:Session[];nextSession:Session|null;observationTargets:Target[];followUpCandidates:{goalId:string;title:string;reason:string;evidenceIds:string[]}[];blockedTargets:{id:string;title:string;reason:string}[]};
export type ParentSkill=SkillBase&{nextActivities:Activity[];learningFocus:Target[]};
export type Projection={contractVersion:'1.0-draft';mode:'synthetic_only';childId:string;crossSkill:CrossSkill[];reviewRequired:true}&({role:'coach';skills:CoachSkill[]}|{role:'parent';skills:ParentSkill[]});
export type NoteInput={discipline:Discipline;note:string;individualConfirmed:boolean};
export type Suggestion={criterionId:string;curriculumVersion:string;skill:string;title:string;observation:Observation;support:Support;sourceText:string;reviewRequired:true;missing:string[]};
export type Suggestions={status:string;suggestions:Suggestion[];unmapped:{text:string;reason:string;criterionId?:string}[];reviewRequired:true};
export interface LocalClient {execute(command:Command):Promise<Receipt>;project(childId:string,learningContexts:Context[]):Promise<Projection>;suggest(childId:string,input:NoteInput):Promise<Suggestions>;}
