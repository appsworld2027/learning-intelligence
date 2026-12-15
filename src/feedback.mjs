import {criteria,skillCode,VERSION} from './catalog.mjs';
const check=(c,e)=>{if(!c)throw Error(e)};
// Deliberately conservative seed vocabulary; these are candidate mappings, not a language model or an assessor.
const rules={
 ART:[['ART.TOOL.REGION.L2.M01.direct_strokes',/\bcolou?red\b.{0,65}\b(?:inside|within|broad region|large region|bird(?:'s)? wing)\b/i],['ART.TOOL.REGION.L2.M01.adjust_direction',/\b(?:changed|adjusted) (?:the |her |his |their )?(?:stroke )?direction\b.{0,50}\b(?:edge|boundary|outline)\b/i],['ART.TOOL.REGION.L2.M01.colour_choice',/\b(?:chose|selected|picked)\b.{0,35}\bcolou?rs?\b/i],['ART-02.L1.P01.observed',/\bcombined two (?:forms|shapes)\b/i],['ART-05.L1.P01.observed',/\b(?:described|explained) (?:the |her |his |their )?(?:picture|drawing|artwork)\b/i]],
 YOG:[['YOG.MOB.COMFORT.L1.M01.stop_cue',/\b(?:followed|responded to) (?:the |a )?(?:coach's |instructor's )?stop (?:cue|signal)\b/i],['YOG.MOB.COMFORT.L1.M01.pause',/\b(?:asked|requested) (?:for |to take )?(?:a )?(?:pause|rest|break)\b/i],['YOG.POSE.CHAKRASANA.RESTRICTED',/\b(?:chakrasana|full wheel pose)\b/i]],
 LIT:[['LIT-01.L1.P01.observed',/\bidentified (?:the |an )?(?:initial|first|starting) sound\b/i],['LIT-03.L2.P01.observed',/\bread (?:a |the )?(?:short )?decodable sentence\b.{0,60}\b(?:meaning|matched|explained|understood)\b/i]],
 GYM:[['GYM-05.L0.P01.observed',/\bidentified (?:the |a )?(?:gym )?(?:boundary|stop signal)\b/i],['GYM-05.L1.P01.observed',/\bwaited for (?:her |his |their |a )?turn\b/i]],
 DAN:[['DAN-01.L2.P01.observed',/\b(?:changed|stopped) (?:the |her |his |their )?gesture\b.{0,50}\b(?:music changed|music stopped|musical change)\b/i],['DAN-03.L0.P01.observed',/\b(?:copied|imitated|mirrored) (?:a |the )?(?:simple )?gesture\b/i]],
 MUS:[['MUS-02.L2.P01.observed',/\b(?:echoed|repeated) (?:a |the )?(?:short )?rhythm\b/i],['MUS-05.L0.P01.observed',/\bchose (?:a |the )?(?:sound|listening role)\b/i]],
 FTB:[['FTB-03.L0.P01.observed',/\brolled (?:the |a )?(?:soft )?ball\b.{0,50}\b(?:to|towards?) (?:a |the |her |his |their )?partner\b/i],['FTB-05.L2.P01.observed',/\b(?:identified|explained) (?:the |a )?(?:game )?rule\b/i]],
 CHS:[['CHS-02.L1.P01.observed',/\bmoved (?:the |a )?(?:taught )?(?:pawn|rook|bishop|knight|queen|king|piece) legally\b/i],['CHS-01.L2.P01.observed',/\b(?:found|located) (?:the |a )?(?:named )?square\b.{0,30}\b[a-h][1-8]\b/i]],
 MAT:[['MAT-01.L1.P01.observed',/\bcounted\b.{0,45}\bone.to.one\b.{0,45}\b(?:total|altogether)\b/i],['MAT-03.L1.P01.observed',/\bextended (?:a |the )?(?:simple )?(?:repeating )?pattern\b/i]],
 COM:[['COM-03.L1.P01.observed',/\bordered (?:two|three|2|3) (?:familiar |picture )?events\b/i],['COM-04.L0.P01.observed',/\b(?:expressed|communicated) (?:a |her |his |their )?(?:choice|preference|need|refusal)\b/i]]
};
function supportOf(text){
 const hits=[];
 // Absence of one particular cue does not establish absence of all support.
 if(/\b(?:independently|without (?:any )?(?:help|prompting|cues)|on (?:her|his|their) own)\b/i.test(text))hits.push('none');
 const positive=text.replace(/\b(?:without|no) (?:any |a |the )?(?:verbal|visual|spoken|physical) (?:cue|reminder|prompt|assistance|support)s?\b/gi,'');
 if(/\b(?:verbal (?:cue|reminder|prompt)|spoken (?:cue|reminder|prompt))s?\b/i.test(positive))hits.push('verbal_cue');
 if(/\bvisual (?:cue|reminder|prompt)s?\b/i.test(positive))hits.push('visual_cue');
 if(/\b(?:after (?:a |the )?demonstration|with modelling|with modeling)\b/i.test(positive))hits.push('demonstration');
 if(/\b(?:with physical assistance|with physical support)\b/i.test(positive))hits.push('physical_assistance');
 return hits.length===1?hits[0]:'unknown';
}
export function suggestObservations({discipline,note,individualConfirmed=false,mode='production'}={}){
 check(mode==='synthetic','SYNTHETIC_SCOPE_REQUIRED');const code=skillCode(discipline);check(code,'UNSUPPORTED_SKILL');check(typeof note==='string'&&note.trim().length>0&&note.length<=2000,'INVALID_NOTE');
 if(individualConfirmed!==true)return {status:'individual_context_required',suggestions:[],unmapped:[],reviewRequired:true};
 const suggestions=[],unmapped=[];
 for(const clause of note.split(/[;.!?\n]+/).map(x=>x.trim()).filter(Boolean)){
  if(/\b(?:all (?:the )?(?:kids|students|children)|some (?:kids|students|children)|everyone|both children|they all|we all|whole class|group of|another child|other students|maybe|might|probably|will|should|could not|couldn't|did not|didn't|unable|not able|not yet|no longer|never|failed)\b/i.test(clause)){unmapped.push({text:clause,reason:'group_or_uncertain_or_negative'});continue;}
  const hits=(rules[code]??[]).filter(([,rx])=>rx.test(clause));
  if(!hits.length){unmapped.push({text:clause,reason:'no_conservative_mapping'});continue;}
  const exposure=/\b(?:introduced|watched|observed (?:the |a )?demonstration|teacher showed|coach showed)\b/i.test(clause),attempt=/\b(?:attempted|tried)\b/i.test(clause);
  for(const [criterionId] of hits){const criterion=criteria[criterionId];
   if(criterion.risk==='restricted'&&!exposure){unmapped.push({text:clause,reason:'restricted_reference_requires_explicit_exposure'});continue;}
   const observation=exposure?'introduced':attempt?'attempted':'demonstrated',support=observation==='demonstrated'?supportOf(clause):'unknown';
   suggestions.push({criterionId,curriculumVersion:criterion.version??VERSION,skill:code,title:criterion.title,observation,support,sourceText:clause,reviewRequired:true,missing:support==='unknown'&&observation==='demonstrated'?['support']:[]});
  }
 }
 // Multiple contradictory statements about one criterion require the coach to choose/correct, not automated resolution.
 const grouped=Map.groupBy(suggestions,s=>s.criterionId),unique=[];
 for(const [id,items] of grouped){if(items.length===1)unique.push(items[0]);else if(items.every(x=>x.observation===items[0].observation&&x.support===items[0].support)){unique.push(items[0]);}else unmapped.push({text:items.map(x=>x.sourceText).join('; '),reason:'conflicting_observations',criterionId:id});}
 return {status:unique.length?'draft_suggestions':'no_supported_suggestions',suggestions:unique,unmapped,reviewRequired:true};
}
