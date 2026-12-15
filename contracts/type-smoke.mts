import {createLocalClient} from '../src/client.mjs';
import type {Context,Projection} from './service.js';
const client=createLocalClient({actorId:'demo-parent'});
const contexts:Context[]=[{discipline:'drawing',age:6,minutes:60,perWeek:3}];
async function sample():Promise<Projection>{const p=await client.project('demo-maya',contexts);if(p.role==='parent'){p.skills[0]?.nextActivities[0]?.steps;}else{p.skills[0]?.nextSession?.goalId;}return p;}
void sample;
