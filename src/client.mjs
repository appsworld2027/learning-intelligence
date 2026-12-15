// Synthetic adapter used by integration fixtures. No real auth or remote deployment support yet.
export function createLocalClient({baseURL='http://127.0.0.1:8766',actorId,fetchImpl=fetch}={}){
 const url=new URL(baseURL);if(url.protocol!=='http:'||url.hostname!=='127.0.0.1'||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('LOCAL_FIXTURE_ONLY');
 if(typeof actorId!=='string'||!/^demo-[a-z0-9-]{1,100}$/.test(actorId))throw Error('DEMO_ACTOR_REQUIRED');
 async function send(path,input){const response=await fetchImpl(new URL(path,url),{method:'POST',headers:{'content-type':'application/json','x-demo-actor':actorId},body:JSON.stringify(input)});const value=await response.json();if(!response.ok)throw Error(value.error??'LOCAL_REQUEST_FAILED');return value;}
 return Object.freeze({execute:command=>send('/v1/local/observations',command),project:(childId,learningContexts)=>send('/v1/local/projection',{childId,learningContexts}),suggest:(childId,input)=>send('/v1/local/suggestions',{childId,...input})});
}
