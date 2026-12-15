import {pilotMilestones,PILOT_VERSION} from '../curriculum/pilot.mjs';
import {draftPath,journey,recommend} from './engine.mjs';
import {skillCode} from './catalog.mjs';
const ok=(v,e)=>{if(!v)throw Error(e)};
// Keep old evidence IDs immutable. These links suggest a related re-observation, never migrate an assessment.
function lessonFor(req,activity,scope,objective){
 if(!activity)return null;
 if(scope.role==='parent')return {kind:'home_practice',minutes:activity.minutes,steps:activity.steps,adaptation:activity.adaptation,observationPrompt:objective};
 const total=req.minutes??activity.minutes;
 if(total<activity.minutes)return null;
 const core=activity.minutes,remaining=total-core;
 const arrival=Math.floor(remaining*.2),repeat=Math.floor(remaining*.5),reflection=remaining-arrival-repeat;
 const stages=[{title:'Welcome and check-in',minutes:arrival,instruction:'Offer choices; confirm materials, comfort and readiness.'},{title:activity.title,minutes:core,instruction:activity.steps.join(' ')},{title:'Explore or adapt',minutes:repeat,instruction:'Coach chooses a suitable extension or repeats the activity if the child wishes; include breaks and an alternative.'},{title:'Reflect and observe',minutes:reflection,instruction:'Invite a child-led reflection; record only directly observed actions and the support given.'}].filter(s=>s.minutes>0);
 return {kind:'coach_session_outline',minutes:total,stages,materials:activity.equipment,observationPrompt:objective,adaptation:activity.adaptation,reviewRequired:true};
}
const related={
 'ART-01.L2.P01':['ART.TOOL.REGION.L2.M01.direct_strokes','ART.TOOL.REGION.L2.M01.adjust_direction'],
 'ART-03.L0.P01':['ART.TOOL.REGION.L2.M01.colour_choice'],
 'YOG-05.L1.P01':['YOG.MOB.COMFORT.L1.M01.stop_cue','YOG.MOB.COMFORT.L1.M01.pause'],
 'YOG-04.L3.P01':['YOG.MOB.COMFORT.L1.M01.pause']
};
export function buildProgramme(req,scope,records=[]){
 const base=draftPath(req),code=skillCode(req.discipline);
 ok(pilotMilestones.some(m=>m.skill===code),'PILOT_NOT_AVAILABLE');
 ok(scope?.mode==='synthetic','SYNTHETIC_SCOPE_REQUIRED');
 const data=journey(scope,records),progress=new Map(data.progress.map(p=>[p.criterionId,p]));
 const nodes=pilotMilestones.filter(m=>m.skill===code);
 const goals=req.goalIds??[];ok(Array.isArray(goals)&&goals.length<=20&&new Set(goals).size===goals.length&&goals.every(g=>nodes.some(n=>n.id===g)),'INVALID_GOALS');
 const level=req.entryLevel;ok(level===undefined||['L0','L1','L2','L3'].includes(level),'INVALID_LEVEL');
 // Coach may explicitly select a starting band; otherwise explore from a known observation, not age.
 const followUps=nodes.flatMap(m=>{
  const prior=nodes.filter(n=>m.prerequisites.some(p=>p.id===n.id)).map(n=>progress.get(n.criterion)).filter(p=>p?.state==='demonstrated_independently');
  return prior.length&&(!req.age||req.age>=m.minAge)&&!progress.has(m.criterion)?[{goalId:m.id,title:m.title,reason:'Explore a related next learning choice after re-observing the prerequisite; mastery is not established.',evidenceIds:prior.flatMap(p=>p.evidenceIds)}]:[];
 });
 const followIds=new Set(followUps.map(f=>f.goalId));
 const targets=nodes.filter(m=>goals.length?goals.includes(m.id):level?m.level===level:m.level==='L0'||(related[m.id]??[]).some(k=>progress.has(k))||progress.has(m.criterion)||followIds.has(m.id));
 const blockedTargets=targets.filter(m=>req.age!==undefined&&req.age<m.minAge).map(m=>({id:m.id,title:m.title,reason:"age_context_not_supported"}));
 const evaluated=targets.filter(m=>req.age===undefined||req.age>=m.minAge).map(m=>{
  const p=progress.get(m.criterion),legacy=(related[m.id]??[]).flatMap(id=>progress.get(id)?.evidenceIds??[]);
  const hasIndependent=p?.state==='demonstrated_independently';
  return {id:m.id,strand:m.strand,level:m.level,title:m.title,criterionId:m.criterion,observation:m.observable,adaptation:m.adaptation,caveat:m.caveat,sourceRefs:m.sources,prerequisites:m.prerequisites,priority:p?.state==='demonstrated_with_support'?0:legacy.length?1:hasIndependent?3:followIds.has(m.id)?1.5:2,state:p?.state??'not_yet_observed',evidenceIds:p?.evidenceIds??[],relatedEvidenceIds:legacy,nextAction:hasIndependent?'reobserve_in_another_comparable_task':p||legacy.length?'adapt_and_reobserve':'explore_without_assuming_level'};
 }).sort((a,b)=>a.priority-b.priority||a.id.localeCompare(b.id));
 const eligibility=recommend({discipline:code,age:req.age,context:scope.role==='coach'?'coach':'parent',equipment:req.equipment??[],adultPresent:req.adultPresent===true,qualifiedCoach:req.qualifiedCoach===true,minutes:req.minutes??10,mode:req.mode,version:PILOT_VERSION});
 const allowed=new Map(eligibility.activities.map(a=>[a.targets[0],a]));
 // A timetable is only planned; never writes to the coach's schedule or student history.
 const slots=evaluated.length?(base.opportunities??0):0;
 const sessions=Array.from({length:slots},(_,i)=>{
  const t=evaluated[i%evaluated.length],a=allowed.get(t.criterionId);
  return {week:Math.floor(i/req.perWeek)+1,slot:i%req.perWeek+1,goalId:t.id,title:t.title,objective:t.observation,activity:a??null,activityStatus:a?'draft_candidate':eligibility.status==='draft_preview_only'?'no_matching_activity':eligibility.status,plannedOnly:true,observationPrompt:t.observation,lesson:lessonFor(req,a,scope,t.observation)};
 });
 return {version:PILOT_VERSION,discipline:code,mode:'synthetic_draft',missing:base.missing,targets:evaluated,blockedTargets,followUpCandidates:followUps,sessions,reviewRequired:true,practiceCandidates:eligibility.activities.filter(a=>evaluated.some(t=>t.criterionId===a.targets[0])),lessonContext:scope.role,priorEvidenceCount:data.progress.filter(p=>p.skill===code).length};
}
