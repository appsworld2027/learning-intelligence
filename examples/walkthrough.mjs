import {appProjection} from '../src/app-projections.mjs';
import {journey,draftPath,recommend} from '../src/engine.mjs';
import {parentScope,coachScope,records} from './fixture.mjs';
console.log(JSON.stringify({coach:{path:draftPath({discipline:'drawing',age:6,minutes:60,perWeek:3,mode:'synthetic'}),journey:journey(coachScope,records)},parent:{journey:journey(parentScope,records),home:recommend({discipline:'drawing',age:6,context:'parent',equipment:['age-safe crayons','paper'],adultPresent:true,mode:'synthetic'})}},null,2));

const req={age:6,minutes:60,perWeek:3,equipment:['age-safe crayons','paper'],adultPresent:true,qualifiedCoach:true};
console.log(JSON.stringify({coach:appProjection({scope:coachScope,records,learningContexts:[{...req,discipline:'drawing'}]}),parent:appProjection({scope:parentScope,records,learningContexts:[{...req,discipline:'drawing'},{...req,discipline:'yoga'}]})},null,2));
