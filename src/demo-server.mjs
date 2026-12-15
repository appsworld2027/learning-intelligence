import {createServer} from 'node:http';
import {journey,draftPath,recommend} from './engine.mjs';
import {buildProgramme} from './programme.mjs';
import {appProjection} from './app-projections.mjs';
import {skillOntology} from './ontology.mjs';
import {draftBlueprints,aliases} from './catalog.mjs';
import {pilotMilestones} from '../curriculum/pilot.mjs';
import {parentScope,coachScope,records} from '../examples/fixture.mjs';
const options=(discipline)=>({discipline,age:6,minutes:60,perWeek:3,equipment:[...new Set(pilotMilestones.filter(m=>m.skill===aliases[discipline]).flatMap(m=>m.materials))],qualifiedCoach:true,adultPresent:true,mode:'synthetic'});
const known=Object.keys(aliases);
// Loopback fixture demo only. Arbitrary child data and write requests are never accepted.
export function makeDemoServer(){return createServer((req,res)=>{
 res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');let status=200,out;
 try{
  const url=new URL(req.url,'http://localhost');
  if(req.method!=='GET'||url.search){status=400;out={error:'FIXTURE_ONLY'};}
  else if(url.pathname==='/health')out={status:'ok',mode:'synthetic-only',productionReady:false};
  else if(url.pathname==='/v1/demo/skills')out=draftBlueprints;
  else if(known.some(d=>url.pathname==='/v1/demo/ontology/'+d))out=skillOntology(url.pathname.split('/').at(-1),{mode:'synthetic'});
  else if(known.some(d=>url.pathname==='/v1/demo/programme/'+d)){
   const d=url.pathname.split('/').at(-1);out=d==='yoga'?buildProgramme({...options(d),minutes:30,perWeek:2},parentScope,records):buildProgramme(options(d),coachScope,records);
  }else if(url.pathname==='/v1/demo/app/coach')out=appProjection({scope:coachScope,records,learningContexts:[options('drawing')]});
  else if(url.pathname==='/v1/demo/app/parent')out=appProjection({scope:parentScope,records,learningContexts:[options('drawing'),options('yoga')]});
  else if(url.pathname==='/v1/demo/coach')out={path:draftPath({discipline:'drawing',age:6,minutes:60,perWeek:3,mode:'synthetic'}),journey:journey(coachScope,records)};
  else if(url.pathname==='/v1/demo/parent')out={journey:journey(parentScope,records),home:recommend({discipline:'drawing',age:6,context:'parent',adultPresent:true,equipment:['age-safe crayons','paper'],mode:'synthetic'})};
  else{status=404;out={error:'NOT_FOUND'};}
 }catch{status=500;out={error:'DEMO_ERROR'};}
 res.writeHead(status);res.end(JSON.stringify(out));
 });}
if(process.argv[1]&&new URL(import.meta.url).pathname===process.argv[1])makeDemoServer().listen(8765,'127.0.0.1',()=>console.log('Synthetic-only preview http://127.0.0.1:8765'));
