import {buildProgramme} from './programme.mjs';
import {skillCode} from './catalog.mjs';
const bands={'3-5':[3,5],'6-8':[6,8]};
// Read-only integration adapter for current Coach Plus V4+ CurriculumRequest / CurriculumResult / MonthRoadmap.
// Keep existing numeric curriculum version and accepted template IDs unchanged; the separate draft string version never replaces them.
export function previewCoachPlus({request,existingCurriculum,existingRoadmap,scope,records=[],exactAge,entryLevel,goalIds,equipment=[],qualifiedCoach=false}={}){
 const baseline={curriculum:structuredClone(existingCurriculum??null),roadmap:structuredClone(existingRoadmap??null)};
 const unavailable=reason=>({status:'existing_only',reason,baseline,candidate:null});
 if(scope?.mode!=='synthetic'||scope.role!=='coach')throw Error('SYNTHETIC_COACH_REQUIRED');
 if(!request||!skillCode(request.discipline))return unavailable('unsupported_discipline');
 const band=request.ageBand===undefined?null:bands[request.ageBand];if(request.ageBand!==undefined&&!band)return unavailable('unsupported_age_band');
 if(exactAge!==undefined&&(!Number.isInteger(exactAge)||exactAge<3||exactAge>8||band&&(exactAge<band[0]||exactAge>band[1])))return unavailable('invalid_age_context');
 if(existingCurriculum&&existingCurriculum.pack!==request.discipline||existingRoadmap&&(existingRoadmap.pack!==request.discipline||existingCurriculum&&existingRoadmap.curriculumVersion!==existingCurriculum.curriculumVersion))return unavailable('baseline_contract_mismatch');
 // A whole batch age band uses its lower bound only as an eligibility filter; never imply a particular child's age or mastery.
 const ages=exactAge!==undefined?[exactAge,exactAge]:band??null;
 const input={discipline:request.discipline,...(ages?{age:ages[0]}:{}),equipment,qualifiedCoach,entryLevel,goalIds,mode:'synthetic'};
 const concept=buildProgramme(input,scope,records);
 const candidate={version:concept.version,ageContext:ages?{min:ages[0],max:ages[1],source:exactAge===undefined?'batch_band':'explicit_child_age'}:null,legacyLevel:request.level??null,legacySpecialisation:request.specialisation??null,targets:concept.targets,followUpCandidates:concept.followUpCandidates,blockedTargets:concept.blockedTargets,datedSessions:[],reviewRequired:true};
 // Existing level vocabulary has 3 levels, ours has 4: do not silently map it. Explicit coach entryLevel/goalIds refine this preview.
 const missing=[];if(!ages)missing.push('age_context');if(!entryLevel&&!goalIds?.length)missing.push('explicit_entry_or_goals_optional');
 if(!existingRoadmap){return {status:'concept_only',reason:'actual_schedule_needed',baseline,candidate:{...candidate,missing}};}
 if(!Array.isArray(existingRoadmap.weeks)||existingRoadmap.weeks.length>4||existingRoadmap.weeks.some(w=>!Array.isArray(w.sessions)))return unavailable('invalid_baseline_schedule');
 const slots=existingRoadmap.weeks.flatMap((w,i)=>w.sessions.map((s,j)=>({...s,week:i+1,slot:j+1})));if(slots.length>100||new Set(slots.map(s=>s.sessionId)).size!==slots.length||slots.some(s=>typeof s.sessionId!=='string'||typeof s.date!=='string'||typeof s.time!=='string'||!Number.isInteger(s.minutes)||s.minutes<1))return unavailable('invalid_baseline_schedule');
 let index=0;
 for(const s of slots){
  const goal=concept.targets.length?concept.targets[index++%concept.targets.length]:null;let preview=null,reason=null;
  if(!goal)reason='no_eligible_target';else if(!ages)reason='age_context_needed';else if(s.minutes>120)reason='duration_outside_service_scope';else{
   const p=buildProgramme({...input,goalIds:[goal.id],minutes:s.minutes,perWeek:1},scope,records);const row=p.sessions[0];
   if(row?.activity&&row.activity.maxAge>=ages[1])preview={goalId:row.goalId,objective:row.objective,activity:row.activity,lesson:row.lesson,observationPrompt:row.observationPrompt};else reason=row?.activityStatus??'activity_not_available';
  }
  candidate.datedSessions.push({sessionId:s.sessionId,date:s.date,time:s.time,week:s.week,slot:s.slot,minutes:s.minutes,legacyTemplateId:s.templateId,preview,reason});
 }
 return {status:'shadow_preview',baseline,candidate:{...candidate,missing}};
}
