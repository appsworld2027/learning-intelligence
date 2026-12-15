import {extension,extensions} from './extension.mjs';
// Original proposed teaching content. Research-informed, not a validated developmental scale.
// Each row: teaching objective; observation; activity prompt; adaptation; observation caveat.
const art=[
['Choose a mark-making tool','Selects a tool and intentionally makes a mark','Offer large paper and two washable mark-makers; invite exploration.','Offer an easy-grip tool or stabilise the paper.','Random contact or adult-guided movement is not independent performance.'],
['Create intentional strokes','Makes a chosen straight or curved stroke','Draw imaginary paths for a toy or a story character. Invite the child to make a path.','Use a larger surface or a short path.','Do not score a copied adult line as independent invention.'],
['Control strokes in a broad area','Directs strokes towards a chosen broad region','Invite the child to colour a large bird wing or a freely chosen shape.','Offer blank paper or a broader region.','Crossing a boundary is not a failure of artistic expression.'],
['Vary marks for an intended effect','Changes line thickness or scale to express an idea','Invite the child to draw quiet rain and heavy rain using different marks.','Use two comfortable tools and demonstrate possibilities.','Ask what effect the child intended; do not infer intent from appearance.'],
['Discover shapes','Identifies or traces a chosen simple shape','Explore large shape outlines and invite the child to trace or draw one.','Use tactile or high-contrast outlines.','Naming a shape and drawing it are separate abilities.'],
['Combine forms','Combines two chosen forms in a drawing','Turn a circle and another shape into an imagined object.','Provide large shapes as optional starting points.','A template filled by an adult is not child construction.'],
['Represent a familiar object','Uses chosen forms or details to represent a familiar object','Invite the child to draw a familiar animal, toy or place in their own way.','Allow verbal description or pointing to parts.','Realistic resemblance is not required.'],
['Plan and revise a picture','Adds or changes a detail to match a stated intention','Invite a picture of an imaginary place; offer time to add or change something.','Use spoken planning or two separate sheets.','Revision is optional, not evidence that the first picture was wrong.'],
['Explore colour','Makes a colour selection during exploration','Offer two contrasting washable crayons and a blank sheet.','Offer labelled or textured tools if colours are difficult to distinguish.','Do not assess colour vision from artwork.'],
['Explore colour combinations','Selects two colours and notices a resulting mixture or overlap','Invite overlapping colours with age-appropriate washable materials.','Use two colours and demonstrate once if requested.','Correct colour naming is not required for exploring mixtures.'],
['Compare colour effects','Describes or indicates a difference between two colour combinations','Make two colour swatches and invite the child to compare them.','Accept pointing, matching or home-language responses.','A guessed answer is not a reliable prediction.'],
['Choose a palette','Chooses colours or media for a self-described purpose','Invite the child to create a picture with a chosen mood or story.','Offer a small set of materials and let the child choose.','Do not infer emotion or personality from chosen colours.'],
['Explore placement','Places a mark or object in a chosen area','Invite marks anywhere on a large sheet, then offer a location choice.','Use a larger sheet and accessible positioning.','A particular page orientation is not required.'],
['Arrange two elements','Places two visual elements in an intended relationship','Invite a picture with two objects beside, above or near each other.','Use moveable large paper shapes under adult oversight.','Record the relationship the child intended, not adult expectations.'],
['Compose a simple scene','Arranges several elements to communicate a scene','Create a park or imaginary world with several chosen elements.','Offer a scene starter without requiring a copy.','Do not require perspective conventions.'],
['Adjust a composition','Changes placement to communicate an intended relationship','Invite the child to try two arrangements before drawing a scene.','Use movable shapes or two sketches.','A child may prefer the original arrangement; record the choice.'],
['Express a preference','Indicates a preferred mark, colour or subject','Invite free drawing and ask which part the child likes.','Accept gesture, pointing or choosing instead of speaking.','Silence does not mean lack of preference.'],
['Describe an artwork','Communicates an idea about their artwork','Invite the child to tell or show what their picture is about.','Allow home language, gestures or AAC.','Do not impose an adult interpretation.'],
['Explore alternatives','Tries another technique or idea voluntarily','Offer a choice of two techniques for the same open-ended prompt.','Keep the familiar tool available.','Declining an alternative does not show a deficit.'],
['Reflect and create','Explains or indicates one intentional creative choice','Invite a personal mini-project and a voluntary sharing moment.','Offer a private reflection or non-verbal choice.','Do not rank artwork or infer personality.']
];
// Yoga rows specify observable participation and conceptual understanding only; no pose prescription.
const yoga=[
['Notice body parts','Identifies a body part by word or gesture','Use a picture or a coach-led body-awareness conversation.','Accept gestures or home-language names.','Naming body parts does not establish movement readiness.'],
['Recognise comfort','Indicates comfort or discomfort','Qualified coach invites the child to describe how an approved activity feels.','Use simple comfort-choice cards.','Do not interpret silence as comfort.'],
['Notice changes in position','Identifies a change in position during a coach-selected activity','Discuss a reviewed movement demonstration and invite description.','Use a picture sequence or observation without movement.','Watching is not performing.'],
['Communicate movement preferences','Chooses or declines an offered option','Coach offers reviewed options including rest; child chooses.','Allow pointing or a stop signal.','Do not infer flexibility from choice.'],
['Explore posture vocabulary','Recognises a posture word or picture','Match simple instructor-approved position pictures with words.','Offer two pictures and accept pointing.','Matching does not establish pose ability.'],
['Recognise comfortable range','Communicates when a movement should stop','Coach chooses an appropriate reviewed movement; child can stop freely.','Offer rest as an equal option.','Never measure maximum range or force a stretch.'],
['Describe a movement transition','Describes the difference between two coach-selected positions','Use a coach-reviewed demonstration and discussion.','Use seated picture matching if movement is unsuitable.','Do not infer ability from correct description.'],
['Choose an appropriate modification','Selects a coach-offered simpler or resting option','Discuss two approved alternatives before a supervised activity.','Use choice cards.','Choice does not certify advanced pose readiness.'],
['Recognise stable support','Identifies where support is available','Discuss a qualified coach’s prepared space and stable-support options.','Use a picture of the space.','No unsupported balance test.'],
['Respond to a stability cue','Responds to an instructor cue to pause or reset','Coach selects a reviewed floor-level activity; observe responses.','Offer stationary observation or rest.','Do not infer balance from compliance alone.'],
['Describe a balance strategy','Communicates a strategy the coach demonstrated','Discuss how the instructor made a reviewed task more comfortable.','Use gestures or pictures.','Describing a strategy is not physical mastery.'],
['Choose a support option','Requests support or rest when needed','Coach offers appropriate supports and respects the child’s choice.','Use a visual request cue.','No progression to elevated equipment or difficult poses.'],
['Notice ordinary breathing','Indicates awareness of ordinary breathing or chooses not to participate','Invite quiet observation while breathing normally.','Offer quiet listening instead.','No breath holds, counting targets or forceful breathing.'],
['Choose a quiet pause','Chooses rest or a quiet listening activity','Offer a comfortable quiet break with an adult nearby.','Keep eyes open if preferred; no required posture.','Do not infer emotional regulation from sitting still.'],
['Describe a preferred rest activity','Communicates a preference for a quiet activity','Offer a choice of listening or resting and ask which is preferred.','Use nonverbal choices.','No claim that a technique treats anxiety or other conditions.'],
['Request a pause independently','Communicates a wish to pause without prompting','Provide a normal opportunity to request rest during a coach-approved session.','Offer a familiar stop signal.','A request is agency evidence, not a medical outcome.'],
['Recognise stop and start signals','Identifies an agreed stop signal','Agree a clear stop signal before any coach-led activity.','Use an accessible visual or audible signal.','Never require a child to continue after declining.'],
['Respond to stop cues','Stops or communicates a wish to pause','Qualified coach uses an agreed stop cue during a reviewed activity.','Offer an observation-only role.','Watching or being moved by an adult is not performance.'],
['Recall a simple routine','Recalls an order of instructor-reviewed activities using words or pictures','Invite the child to arrange pictures of an approved routine.','Use two pictures or provide a model.','Recall is not physical readiness.'],
['Participate with choice','Communicates choice of activity, modification or rest','Coach invites the child to choose among approved options and reflect afterwards.','Use visual options and accept refusal.','No automatic advanced-pose eligibility.']
];
export const PILOT_VERSION='pilot-draft-2';
const sources={...Object.fromEntries(Object.entries(extensions).map(([k,v])=>[k,v.refs])),ART:['R01','R03','R04','R20'],YOG:['R01','R03','R07','R21']};
export const pilotMilestones=[...Object.entries({ART:art,YOG:yoga,...Object.fromEntries(Object.entries(extension).map(([skill,strands])=>[skill,strands.flat().map(row=>[...row.split('|'),extensions[skill].adapt,extensions[skill].caveat])]))}).flatMap(([skill,rows])=>rows.map((r,i)=>{
 const strand=skill+'-'+String(Math.floor(i/4)+1).padStart(2,'0'),level='L'+i%4,id=strand+'.'+level+'.P01';
 const criterion=id+'.observed';
 return {id,skill,strand,level,title:r[0],criterion,observable:r[1],prompt:r[2],adaptation:r[3],caveat:r[4],sources:sources[skill],risk:'low',reviewStatus:'draft',minAge:extensions[skill]?.min(i)??3,materials:extensions[skill]?.materials??(skill==='ART'?['age-safe crayons','paper']:[]),prerequisites:i%4?[{id:strand+'.L'+(i%4-1)+'.P01',kind:'soft'}]:[],version:PILOT_VERSION};
}))];
const agencyIds=new Set(["ART-01.L0.P01","ART-03.L0.P01","ART-05.L0.P01","YOG-01.L3.P01","YOG-02.L1.P01","YOG-02.L3.P01","YOG-03.L3.P01","YOG-04.L1.P01","YOG-04.L3.P01","YOG-05.L3.P01","DAN-05.L0.P01","MUS-03.L0.P01","MUS-05.L0.P01","FTB-05.L0.P01","CHS-05.L0.P01","MAT-05.L0.P01","COM-04.L0.P01"]);
export const pilotCriteria=Object.fromEntries(pilotMilestones.map(m=>[m.criterion,{skill:m.skill,milestone:m.id,title:m.observable,source:m.sources,risk:'low',version:PILOT_VERSION,...(agencyIds.has(m.id)?{domain:'agency'}:{})}]));
export const pilotActivities=pilotMilestones.flatMap(m=>{
 const contexts=m.skill==='ART'?['coach','parent','child_directed']:
 m.skill==='YOG'?['coach',...(m.strand==='YOG-04'&&m.level!=='L3'||m.strand==='YOG-05'&&m.level==='L0'?['parent']:[])]:
 m.skill==='GYM'?['coach']:
 m.skill==='FTB'?['coach',...(m.id==='FTB-03.L0.P01'?['parent']:[])]:
 m.skill==='DAN'?['coach',...(m.level==='L0'?['parent']:[])]:
 ['coach','parent',...(['MAT','MUS','COM','CHS','LIT'].includes(m.skill)&&m.level==='L0'?['child_directed']:[])];
 return contexts.map(context=>({id:m.id+'.'+context,skill:m.skill,title:m.title,minAge:m.minAge,maxAge:8,minutes:context==='coach'?10:5,context,risk:'low',equipment:m.materials,targets:[m.criterion],steps:[context==='child_directed'?'Adult provides appropriate materials and remains nearby.':'Adult offers the activity without pressure.',m.prompt],adaptation:m.adaptation,observationCaveat:m.caveat,source:m.sources,status:'draft',version:PILOT_VERSION}));
});
