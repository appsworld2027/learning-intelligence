import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join} from 'node:path';
import {makeLocalService} from '../src/local-service.mjs';import {createLocalClient} from '../src/client.mjs';
// Demonstrates actual request/response and persistence using fictional data only.
const dir=mkdtempSync(join(tmpdir(),'li-walkthrough-')),file=join(dir,'events.json');
let server=makeLocalService({file});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const connect=actorId=>createLocalClient({baseURL:'http://127.0.0.1:'+server.address().port,actorId});
const childId='demo-maya';
const contexts=[{discipline:'drawing',age:6,minutes:60,perWeek:3,equipment:['paper','age-safe crayons'],adultPresent:true},{discipline:'yoga',age:6,minutes:30,perWeek:2,adultPresent:true,qualifiedCoach:true}];
async function record(actor,discipline,note,prefix,at,context){const client=connect(actor),result=await client.suggest(childId,{discipline,note,individualConfirmed:true});let i=0;for(const s of result.suggestions){const id='demo-'+prefix+'-'+(++i);await client.execute({type:'draft',operationId:id+'-draft',recordId:id,childId,observation:{criterionId:s.criterionId,curriculumVersion:s.curriculumVersion,sessionId:'demo-'+prefix,context,at,observation:s.observation,support:s.support}});await client.execute({type:'confirm',operationId:id+'-confirm',recordId:id,childId,parentShared:true});}return result;}
try{
 const a1=await record('demo-art-coach','drawing','Changed stroke direction near the outline after a demonstration.','art-week1','2026-12-07T10:00:00Z','broad-outline');
 const a2=await record('demo-art-coach','drawing','Changed stroke direction near the outline with a verbal cue; chose colours independently.','art-week2','2026-12-14T10:00:00Z','broad-outline');
 const y=await record('demo-yoga-coach','yoga','Asked for a pause without prompting; watched a demonstration of Chakrasana.','yoga-week2','2026-12-14T11:00:00Z','reviewed-session');
 const coach=await connect('demo-art-coach').project(childId,[contexts[0]]),parent=await connect('demo-parent').project(childId,contexts);
 await new Promise(r=>server.close(r));server=makeLocalService({file});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const recovered=await connect('demo-parent').project(childId,contexts);
 await connect('demo-art-coach').execute({type:'change_sharing',operationId:'demo-revoke-colour',recordId:'demo-art-week2-2',childId,observation:{replacementId:'demo-colour-private'},parentShared:false});
 const revised=await connect('demo-parent').project(childId,contexts);
 console.log(JSON.stringify({noteSuggestions:[a1,a2,y],coach,parent,restartPreserved:JSON.stringify(parent)===JSON.stringify(recovered),afterRevocation:{crossSkill:revised.crossSkill,skills:revised.skills.map(s=>({skill:s.skill,insights:s.insights,progress:s.progress}))}},null,2));
}finally{await new Promise(r=>server.close(r));rmSync(dir,{recursive:true,force:true});}
