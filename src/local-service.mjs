import {createServer} from 'node:http';
import {LearningLedger} from './ledger.mjs';
// Loopback-only synthetic development interface. Header selects a registered fixture, not authentication.
export function makeLocalService({file,clock}){
 const ledger=new LearningLedger({file,clock});
 return createServer(async(req,res)=>{
  let code=200,out;
  try{
   const u=new URL(req.url,'http://localhost');
   if(req.method==='GET'&&u.pathname==='/health'&&!u.search)out={mode:'synthetic_persistent_demo',revision:ledger.revision,productionReady:false};
   else if(req.method==='POST'&&!u.search&&['/v1/local/observations','/v1/local/projection','/v1/local/suggestions'].includes(u.pathname)){
    let bytes=0;const chunks=[];for await(const part of req){bytes+=part.length;if(bytes>64*1024)throw Error('REQUEST_TOO_LARGE');chunks.push(part);}
    const input=JSON.parse(Buffer.concat(chunks).toString('utf8')),actor=req.headers['x-demo-actor'];
    if(u.pathname.endsWith('observations'))out=ledger.execute(actor,input);
    else if(u.pathname.endsWith('suggestions')){if(!input||Object.keys(input).some(k=>!['childId','discipline','note','individualConfirmed'].includes(k)))throw Error('INVALID_REQUEST');const {childId,...details}=input;out=ledger.suggest(actor,childId,details);}
    else {if(!input||Object.keys(input).some(k=>!['childId','learningContexts'].includes(k)))throw Error('INVALID_PROJECTION');out=ledger.project(actor,input.childId,input.learningContexts);}
   }else{code=404;out={error:'NOT_FOUND'};}
  }catch(e){code=e.message==='SCOPE_DENIED'||e.message==='UNKNOWN_DEMO_CHILD'||e.message==='INVALID_PROJECTION_SCOPE'?403:400;out={error:/^[A-Z][A-Z_]+$/.test(e.message)?e.message:'INVALID_REQUEST'};}
  res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(out));
 });
}
if(process.argv[1]&&new URL(import.meta.url).pathname===process.argv[1])makeLocalService({file:process.env.DEMO_LEDGER_FILE??'.local/learning-events.json'}).listen(8766,'127.0.0.1',()=>console.log('Persistent synthetic service http://127.0.0.1:8766'));
