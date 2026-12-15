import {journey} from './engine.mjs';
import {buildProgramme} from './programme.mjs';
import {skillCode} from './catalog.mjs';
const check=(cond,error)=>{if(!cond)throw Error(error)};
// Integration seam: input is a synthetic projection. A trusted app-side adapter must establish identity, scope and permissions before future real use.
export function appProjection({scope,records,learningContexts}) {
 check(scope?.mode==='synthetic','SYNTHETIC_SCOPE_REQUIRED');
 check(Array.isArray(learningContexts)&&learningContexts.length<=10,'INVALID_CONTEXTS');
 const codes=learningContexts.map(c=>skillCode(c.discipline));
 check(codes.every(Boolean)&&new Set(codes).size===codes.length,'INVALID_CONTEXTS');
 const full=journey(scope,records);
 const relevant=new Set(codes);
 const skills=learningContexts.map((c,i)=>{
  const code=codes[i];const programme=buildProgramme({...c,mode:'synthetic'},scope,records);
  const progress=full.progress.filter(p=>p.skill===code),insights=full.insights.filter(p=>p.skill===code);
  const milestones=full.milestones.filter(p=>p.skill===code);
  return {discipline:c.discipline,skill:code,curriculumVersion:programme.version,progress,insights,milestones,
    ...(scope.role==='coach'?{roadmap:programme.sessions,nextSession:programme.sessions[0]??null,observationTargets:programme.targets,followUpCandidates:programme.followUpCandidates,missing:programme.missing,blockedTargets:programme.blockedTargets}:{nextActivities:programme.practiceCandidates.slice(0,3),learningFocus:programme.targets.slice(0,3),missing:programme.missing})};
 });
 const crossSkill=scope.role==='parent'?full.crossSkill.map(x=>({...x,examples:x.examples.filter(e=>relevant.has(e.skill))})).filter(x=>x.examples.length>=2):[];
 return {contractVersion:'1.0-draft',mode:'synthetic_only',role:scope.role,childId:scope.childId,skills,crossSkill,reviewRequired:true};
}
