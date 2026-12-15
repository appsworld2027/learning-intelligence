import {pilotCriteria,pilotActivities} from '../curriculum/pilot.mjs';
import { readFileSync } from 'node:fs';
export const draftBlueprints = JSON.parse(readFileSync(new URL('../curriculum/draft-blueprints.json', import.meta.url), 'utf8'));
export const aliases = Object.freeze({drawing:'ART', phonetics:'LIT', yoga:'YOG', gymnastics:'GYM', dance:'DAN', music:'MUS', football:'FTB', chess:'CHS', maths:'MAT', storytelling:'COM'});
export function skillCode(input) { if (typeof input !== 'string') return null; return Object.hasOwn(aliases,input) ? aliases[input] : draftBlueprints.skills.some(s=>s.skill===input)?input:null; }
export const criteria = Object.freeze({
 ...pilotCriteria,
 'ART.TOOL.REGION.L2.M01.direct_strokes':{skill:'ART',milestone:'ART.TOOL.REGION.L2.M01',title:'Direct strokes into a chosen broad region',domain:'fine-motor',risk:'low',source:['R01','R04']},
 'ART.TOOL.REGION.L2.M01.adjust_direction':{skill:'ART',milestone:'ART.TOOL.REGION.L2.M01',title:'Adjust stroke direction near a boundary',domain:'fine-motor',risk:'low',source:['R01','R04']},
 'ART.TOOL.REGION.L2.M01.colour_choice':{skill:'ART',milestone:'ART.TOOL.REGION.L2.M01',title:'Choose a colour',domain:'agency',risk:'low',source:['R01','R04']},
 'YOG.MOB.COMFORT.L1.M01.stop_cue':{skill:'YOG',milestone:'YOG.MOB.COMFORT.L1.M01',title:'Respond to a stop cue',domain:'safe-participation',risk:'low',source:['R01','R07']},
 'YOG.MOB.COMFORT.L1.M01.pause':{skill:'YOG',milestone:'YOG.MOB.COMFORT.L1.M01',title:'Communicate a wish to pause',domain:'agency',risk:'low',source:['R01','R07']},
 'YOG.POSE.CHAKRASANA.RESTRICTED':{skill:'YOG',milestone:'YOG.POSE.CHAKRASANA.RESTRICTED',title:'Chakrasana (restricted reference)',risk:'restricted',source:['R07']}
});
export const activities = Object.freeze([
 ...pilotActivities,
 {id:'ART.ACT.BIRD.BROAD.01',skill:'ART',title:'A bird of your own colours',minAge:3,maxAge:8,minutes:10,context:'coach',risk:'low',equipment:['age-safe crayons','paper'],targets:['ART.TOOL.REGION.L2.M01.direct_strokes','ART.TOOL.REGION.L2.M01.adjust_direction','ART.TOOL.REGION.L2.M01.colour_choice'],steps:['Offer a large outline or blank paper.','Let the child choose colours and explore.','Observe what the child does and what support is used.'],source:['R01','R04'],status:'draft'},
 {id:'ART.ACT.BIRD.HOME.01',skill:'ART',title:'Choose colours for a picture',minAge:3,maxAge:8,minutes:5,context:'parent',risk:'low',equipment:['age-safe crayons','paper'],targets:['ART.TOOL.REGION.L2.M01.colour_choice'],steps:['Offer safe crayons and large paper.','Invite the child to choose colours; accept any choice.'],source:['R01','R04'],status:'draft'},
 {id:'ART.ACT.FREE.01',skill:'ART',title:'Your own picture',minAge:3,maxAge:8,minutes:5,context:'child_directed',risk:'low',equipment:['age-safe crayons','paper'],targets:['ART.TOOL.REGION.L2.M01.colour_choice'],steps:['Provide safe materials and an adult nearby.','Let the child choose what to draw.'],source:['R01','R04'],status:'draft'},
 {id:'YOG.ACT.REST.01',skill:'YOG',title:'Choose a quiet pause',minAge:3,maxAge:8,minutes:3,context:'parent',risk:'low',equipment:[],targets:['YOG.MOB.COMFORT.L1.M01.pause'],steps:['With a guardian present, invite a comfortable quiet rest.','Allow ordinary breathing and stop whenever the child chooses.'],source:['R01','R07'],status:'draft'},
 {id:'YOG.ACT.COACH.01',skill:'YOG',title:'Notice comfort and choice',minAge:3,maxAge:8,minutes:5,context:'coach',risk:'low',equipment:[],targets:['YOG.MOB.COMFORT.L1.M01.stop_cue','YOG.MOB.COMFORT.L1.M01.pause'],steps:['Qualified coach selects an appropriate reviewed movement; this draft supplies no pose instruction.','Invite a pause and respect the child’s choice to stop.'],source:['R01','R07'],status:'draft'}
]);
export const VERSION='draft-1';
