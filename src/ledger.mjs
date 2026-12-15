import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {randomUUID,createHash} from 'node:crypto';
import {criteria,skillCode,VERSION} from './catalog.mjs';
import {scopedEvidence} from './engine.mjs';
import {appProjection} from './app-projections.mjs';
import {suggestObservations} from './feedback.mjs';
const check=(c,e)=>{if(!c)throw Error(e)};
const id=v=>typeof v==='string'&&/^demo-[a-z0-9-]{1,100}$/.test(v);
const slug=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9_-]{0,119}$/.test(v);
const exact=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).every(k=>keys.includes(k));
const canonical=o=>o===null||typeof o!=='object'?JSON.stringify(o):Array.isArray(o)?'['+o.map(canonical).join(',')+']':'{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+canonical(o[k])).join(',')+'}';
const digest=o=>createHash('sha256').update(canonical(o)).digest('hex');
const observedDate=s=>{
 check(typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(s)&&Number.isFinite(Date.parse(s)),'INVALID_OBSERVATION_DATE');
 const iso=new Date(s).toISOString();check(iso===s||iso.replace('.000Z','Z')===s,'INVALID_OBSERVATION_DATE');return iso;
};
// Fictional relationships only. The future trusted app adapter will supply actual authorizations.
const directory={
 'demo-maya':{parent:'demo-parent',coaches:{'demo-art-coach':['ART'],'demo-yoga-coach':['YOG']}},
 'demo-other':{parent:'demo-other-parent',coaches:{'demo-art-coach':['ART'],'demo-other-coach':['LIT']}}
};
function resolve(actorId,childId){
 check(id(actorId)&&id(childId)&&Object.hasOwn(directory,childId),'UNKNOWN_DEMO_CHILD');const child=directory[childId];
 if(child.parent===actorId)return {scope:{mode:'synthetic',role:'parent',actorId,childId},skills:[...new Set(Object.values(child.coaches).flat())]};
 check(Object.hasOwn(child.coaches,actorId),'SCOPE_DENIED');return {scope:{mode:'synthetic',role:'coach',actorId,childId},skills:child.coaches[actorId]};
}
function fold(events){
 const records=new Map(),ops=new Map();let seq=0;
 for(const e of events){
  check(e?.sequence===++seq&&typeof e.key==='string'&&!ops.has(e.key)&&typeof e.fingerprint==='string'&&e.result?.revision===seq,'INVALID_LEDGER_HISTORY');
  check(e.record&&id(e.record.id)&&id(e.record.childId)&&id(e.record.actorId),'INVALID_LEDGER_HISTORY');
  if(e.kind==='create'||e.kind==='replacement'){check(!records.has(e.record.id),'INVALID_LEDGER_HISTORY');}
  else if(e.kind==='confirm'){const prior=records.get(e.record.id);check(prior?.status==='pending'&&e.record.status==='confirmed','INVALID_LEDGER_HISTORY');}
  else throw Error('INVALID_LEDGER_HISTORY');
  records.set(e.record.id,e.record);ops.set(e.key,e);
 }
 return {records,ops};
}
const active=(records,r)=>r.status==='confirmed'&&![...records.values()].some(x=>x.replacesId===r.id&&x.status!=='pending');
function validateProjected(records){
 for(const [childId,rows] of Map.groupBy([...records.values()],r=>r.childId)){
  for(const r of rows){const auth=resolve(r.actorId,childId);check(auth.scope.role===r.actorRole&&auth.skills.includes(criteria[r.criterionId]?.skill),'INVALID_LEDGER_SCOPE');}
  scopedEvidence(resolve(directory[childId].parent,childId).scope,rows);
 }
}
// Single-process, synchronous, atomic-replace store for synthetic development. Not a production database or multi-process writer.
export class LearningLedger {
 #file;#events;#clock;
 constructor({file,clock=()=>new Date()}={}){
  check(typeof file==='string'&&file.length>0,'LEDGER_FILE_REQUIRED');this.#file=file;this.#clock=clock;
  try{const x=JSON.parse(readFileSync(file,'utf8'));check(x.version===1&&Array.isArray(x.events),'INVALID_LEDGER_FILE');this.#events=x.events;validateProjected(fold(this.#events).records);}
  catch(e){if(e.code==='ENOENT')this.#events=[];else throw e;}
 }
 #save(events){mkdirSync(dirname(this.#file),{recursive:true});const tmp=this.#file+'.'+randomUUID()+'.tmp';writeFileSync(tmp,JSON.stringify({version:1,events})+'\n',{mode:0o600});renameSync(tmp,this.#file);this.#events=events;}
 #now(){const time=+this.#clock();check(Number.isFinite(time),'INVALID_CLOCK');const prev=Math.max(-Infinity,...this.#events.map(e=>Date.parse(e.record.recordedAt)));return new Date(Math.max(time,prev+1)).toISOString();}
 execute(actorId,command){
  check(exact(command,['type','operationId','childId','recordId','observation','parentShared'])&&id(command.operationId)&&id(command.recordId),'INVALID_COMMAND');
  const auth=resolve(actorId,command.childId),scope=auth.scope,{records,ops}=fold(this.#events);
  const key=actorId+':'+command.operationId,fp=digest(command),existing=ops.get(key);
  if(existing){check(existing.fingerprint===fp,'IDEMPOTENCY_CONFLICT');return structuredClone(existing.result);}
  const time=this.#now();let record,kind;
  const ownRecord=()=>{const r=records.get(command.recordId);check(r&&r.childId===scope.childId&&r.actorId===actorId,'RECORD_NOT_FOUND');return r;};
  if(command.type==='draft'){
   check(!records.has(command.recordId)&&exact(command.observation,['criterionId','curriculumVersion','sessionId','context','at','observation','support','replacesId']),'INVALID_DRAFT');
   check(command.parentShared===undefined,'REVIEW_REQUIRED');const o=command.observation;
   check(id(o.sessionId)&&slug(o.context)&&typeof o.criterionId==='string'&&Object.hasOwn(criteria,o.criterionId)&&auth.skills.includes(criteria[o.criterionId].skill),'INVALID_OBSERVATION_SCOPE');
   check(o.curriculumVersion===(criteria[o.criterionId].version??VERSION),'UNKNOWN_CRITERION_OR_VERSION');
   if(o.replacesId!==undefined){const old=records.get(o.replacesId);check(id(o.replacesId)&&old&&active(records,old)&&old.actorId===actorId&&old.childId===scope.childId&&old.criterionId===o.criterionId,'INVALID_CORRECTION_TARGET');}
   record={id:command.recordId,childId:scope.childId,actorId,actorRole:scope.role,sourceType:scope.role==='coach'?'direct_observation':'parent_report',status:'pending',parentShared:false,criterionId:o.criterionId,curriculumVersion:o.curriculumVersion,sessionId:o.sessionId,context:o.context,at:observedDate(o.at),recordedAt:time,observation:o.observation,support:o.support,...(o.replacesId!==undefined?{replacesId:o.replacesId}:{})};kind='create';
  }else if(command.type==='confirm'){
   check(command.observation===undefined&&typeof command.parentShared==='boolean','INVALID_CONFIRMATION');const old=ownRecord();check(old.status==='pending','NOT_PENDING');check(scope.role==='coach'||!command.parentShared,'PARENT_SHARE_NOT_SUPPORTED');
   if(old.replacesId){const target=records.get(old.replacesId);check(target&&active(records,target),'CORRECTION_TARGET_CHANGED');}
   record={...old,status:'confirmed',parentShared:command.parentShared};kind='confirm';
  }else if(command.type==='retract'||command.type==='change_sharing'){
   check(exact(command.observation,['replacementId'])&&id(command.observation.replacementId)&&!records.has(command.observation.replacementId),'INVALID_REPLACEMENT');const old=ownRecord();check(active(records,old),'RECORD_NOT_ACTIVE');
   if(command.type==='change_sharing'){check(scope.role==='coach'&&typeof command.parentShared==='boolean','INVALID_SHARE_CHANGE');}
   else check(command.parentShared===undefined,'INVALID_RETRACTION');
   record={...old,id:command.observation.replacementId,recordedAt:time,replacesId:old.id,status:command.type==='retract'?'retracted':'confirmed',parentShared:command.type==='change_sharing'?command.parentShared:false};kind='replacement';
  }else throw Error('UNKNOWN_COMMAND');
  const sequence=this.#events.length+1,result={operationId:command.operationId,recordId:record.id,status:record.status,revision:sequence};
  const next=[...this.#events,{sequence,key,fingerprint:fp,kind,record,result}];validateProjected(fold(next).records);this.#save(next);return structuredClone(result);
 }
 project(actorId,childId,learningContexts){
  const auth=resolve(actorId,childId);check(Array.isArray(learningContexts)&&learningContexts.every(c=>c&&auth.skills.includes(skillCode(c.discipline))),'INVALID_PROJECTION_SCOPE');
  const rows=[...fold(this.#events).records.values()].filter(r=>r.childId===childId);return appProjection({scope:auth.scope,records:rows,learningContexts});
 }
 suggest(actorId,childId,input){const auth=resolve(actorId,childId);check(auth.scope.role==='coach'&&exact(input,['discipline','note','individualConfirmed'])&&auth.skills.includes(skillCode(input.discipline)),'INVALID_PROJECTION_SCOPE');return suggestObservations({...input,mode:'synthetic'});}
 get revision(){return this.#events.length;}
}
