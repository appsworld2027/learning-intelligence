import { criteria, activities, draftBlueprints, skillCode, VERSION } from './catalog.mjs';
const observations = new Set(['introduced','attempted','demonstrated','not_observed','declined','absent']);
const supports = new Set(['none','verbal_cue','visual_cue','demonstration','physical_assistance','unknown']);
const rank = {none:0,verbal_cue:1,visual_cue:1,demonstration:2,physical_assistance:3};
const isDate = x => typeof x==='string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(x) && Number.isFinite(Date.parse(x));
const str = x => typeof x==='string' && x.length>0 && x.length<=160;
function guard(cond,msg) { if(!cond) throw new Error(msg); }
// No production authorization implementation. This initial engine is deliberately restricted to a single synthetic fixture namespace.
function demoScope(scope) { guard(scope?.mode==='synthetic' && /^demo-[a-z0-9-]+$/.test(scope.childId??'') && /^demo-[a-z0-9-]+$/.test(scope.actorId??'') && ['coach','parent'].includes(scope.role),'SYNTHETIC_SCOPE_REQUIRED'); }
function validRecord(e) {
 guard(e && str(e.id)&&str(e.childId)&&str(e.sessionId)&&str(e.actorId)&&str(e.context)&&isDate(e.at),'INVALID_EVIDENCE');
 guard(Object.hasOwn(criteria,e.criterionId)&&e.curriculumVersion===(criteria[e.criterionId].version??VERSION),'UNKNOWN_CRITERION_OR_VERSION');
 guard(['coach','parent'].includes(e.actorRole)&&observations.has(e.observation)&&supports.has(e.support),'INVALID_EVIDENCE_ENUM');
 guard(['direct_observation','parent_report'].includes(e.sourceType)&&((e.actorRole==='parent')===(e.sourceType==='parent_report')),'INVALID_SOURCE');
 guard(['pending','confirmed','retracted'].includes(e.status)&&typeof e.parentShared==='boolean','INVALID_REVIEW');
 if(e.recordedAt!==undefined) guard(isDate(e.recordedAt),'INVALID_RECORDED_AT');
 if(e.replacesId!==undefined) guard(str(e.replacesId)&&e.replacesId!==e.id,'INVALID_CORRECTION');
 return e;
}
export function scopedEvidence(scope,records) {
 demoScope(scope);guard(Array.isArray(records)&&records.length<=5000,'INVALID_RECORDS');
 // Input must already be projected by a trusted source. Fail closed on mixed child IDs rather than silently accepting them.
 const seen=new Map();for(const raw of records){const e=validRecord(raw);guard(e.childId===scope.childId,'MIXED_CHILD_SCOPE');const old=seen.get(e.id);if(old){guard(JSON.stringify(old)===JSON.stringify(e),'CONFLICTING_EVENT_ID');continue;}seen.set(e.id,e);}
 const own=e=>scope.role==='parent'?e.actorRole==='parent'&&e.actorId===scope.actorId||e.actorRole==='coach'&&e.parentShared===true:e.actorRole==='coach'&&e.actorId===scope.actorId;
 const visible=[...seen.values()].filter(own);const superseded=new Set();
 // A confirmed private correction can invalidate an older shared fact without disclosing the new fact.
 for(const e of seen.values()){if(e.replacesId){const previous=seen.get(e.replacesId);guard(previous&&previous.actorId===e.actorId&&previous.actorRole===e.actorRole&&previous.criterionId===e.criterionId&&Date.parse(previous.recordedAt??previous.at)<Date.parse(e.recordedAt??e.at),'INVALID_CORRECTION_CHAIN');if(e.status!=='pending')superseded.add(previous.id);}}
 return visible.filter(e=>e.status==='confirmed'&&!superseded.has(e.id)).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||a.id.localeCompare(b.id));
}
export function journey(scope,records) {
 const evidence=scopedEvidence(scope,records);const groups=Map.groupBy(evidence,e=>e.criterionId);const progress=[];const insights=[];
 for(const [id,all] of groups){const node=criteria[id];const usable=all.filter(e=>e.observation==='demonstrated'&&e.support!=='unknown'&&node.risk==='low');const last=usable.at(-1);let state='not_yet_observed';
 if(last){state=last.support==='none'?'demonstrated_independently':'demonstrated_with_support';}else if(all.some(e=>e.observation==='introduced'||e.observation==='attempted'))state='introduced_or_attempted';
 // No consistency promotion until criterion-specific specialist policy is approved.
 const prior=last&&usable.slice(0,-1).reverse().find(e=>e.context===last.context&&e.actorRole===last.actorRole&&e.actorId===last.actorId&&e.sessionId!==last.sessionId&&Date.parse(e.at)<Date.parse(last.at));
 const reduced=!!(prior&&rank[last.support]<rank[prior.support]);
 const increased=!!(prior&&rank[last.support]>rank[prior.support]);
 progress.push({criterionId:id,skill:node.skill,curriculumVersion:node.version??VERSION,title:node.title,state,evidenceIds:all.map(e=>e.id),latestDemonstration:last?.id??null,source:last?.actorRole??null,comparison:reduced?'less_support':increased?'mixed_support':null,timeline:all.map(e=>({evidenceId:e.id,at:e.at,sessionId:e.sessionId,observation:e.observation,support:e.support,source:e.actorRole,context:e.context}))});
 if(reduced)insights.push({skill:node.skill,kind:'reduced_support',text:`Less support was reported for ${node.title.toLowerCase()} in a comparable activity.`,evidenceIds:[prior.id,last.id],source:last.actorRole});
 if(increased)insights.push({skill:node.skill,kind:'mixed_evidence',text:`Support varied for ${node.title.toLowerCase()}; consider another observation in a comparable context.`,evidenceIds:[prior.id,last.id],source:last.actorRole});
 }
 const choice=evidence.filter(e=>e.observation==='demonstrated'&&e.support==='none'&&criteria[e.criterionId].domain==='agency');const examples=[...Map.groupBy(choice,e=>criteria[e.criterionId].skill).values()].map(x=>x.at(-1));
 const crossSkill=examples.length>=2?[{domain:'agency',text:'Examples of making choices or communicating needs were reported in different activities. This does not establish transfer or a general trait.',examples:examples.map(e=>({skill:criteria[e.criterionId].skill,criterion:criteria[e.criterionId].title,evidenceId:e.id,source:e.actorRole}))}]:[];
 const milestones=[...Map.groupBy(progress,p=>criteria[p.criterionId].milestone)].map(([id,items])=>({id,skill:items[0].skill,criteria:items.map(p=>({id:p.criterionId,state:p.state})),status:'not_assessed_as_complete',reason:'Specialist-approved milestone aggregation policy not available'}));
 return {version:VERSION,mode:'synthetic_draft',childId:scope.childId,progress,milestones,insights,crossSkill};
}
export function draftPath({discipline,age,minutes,perWeek,mode='production'}={}) {
 guard(mode==='synthetic','CURRICULUM_NOT_PUBLISHED');const code=skillCode(discipline);guard(code,'UNSUPPORTED_SKILL');
 guard(age===undefined||Number.isInteger(age)&&age>=3&&age<=8,'UNSUPPORTED_AGE');guard(minutes===undefined||Number.isInteger(minutes)&&minutes>=1&&minutes<=120,'INVALID_DURATION');guard(perWeek===undefined||Number.isInteger(perWeek)&&perWeek>=1&&perWeek<=7,'INVALID_FREQUENCY');
 const skill=draftBlueprints.skills.find(s=>s.skill===code);const themes=code==='ART'?['Marks and shapes','Colour and broad-region control','Representation and creative choices','Personal project and re-observation']:skill.strands.slice(0,4).map(s=>s.title);
 // Concepts only, never automatically infer level or issue a physical exercise instruction.
 return {pack:code,version:draftBlueprints.version,status:'unreviewed_concept',title:skill.title,missing:['age','minutes','perWeek'].filter(k=>({age,minutes,perWeek})[k]===undefined),opportunities:perWeek?perWeek*4:null,sequence:Array.from({length:4},(_,i)=>({week:i+1,theme:themes[i],plannedOnly:true})),strands:skill.strands.map(s=>({id:s.id,title:s.title})),reviewRequired:true};
}
export function recommend({discipline,age,context,equipment=[],minutes=10,adultPresent=false,qualifiedCoach=false,mode='production',version=VERSION}={}) {
 guard(['coach','parent','child_directed'].includes(context),'INVALID_CONTEXT');guard(Array.isArray(equipment)&&equipment.every(str),'INVALID_EQUIPMENT');guard(Number.isInteger(minutes)&&minutes>0&&minutes<=120,'INVALID_DURATION');
 if(mode!=='synthetic')return {status:'blocked_unreviewed',activities:[]};const code=skillCode(discipline);if(!code||!Number.isInteger(age)||age<3||age>8)return {status:'missing_or_unsupported_context',activities:[]};
 if(context!=='coach'&&!adultPresent||['YOG','GYM','FTB'].includes(code)&&context==='coach'&&!qualifiedCoach)return {status:'supervision_required',activities:[]};
 return {status:'draft_preview_only',activities:activities.filter(a=>(a.version??VERSION)===version&&a.skill===code&&a.context===context&&a.minAge<=age&&a.maxAge>=age&&a.minutes<=minutes&&a.risk==='low'&&a.equipment.every(x=>equipment.includes(x))).map(a=>({...structuredClone(a),reviewRequired:true}))};
}
