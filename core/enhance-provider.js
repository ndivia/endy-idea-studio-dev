// Native Perchance execution only. No nested provider frame, popup or shared Studio Bridge.
// The dedicated Perchance host loads this same GitHub UI and exposes a native function.
export const HOST_URL='https://815aefcc523f3cbdfe2ccbbc1c4f1134.perchance.org/endy-idea-enhance-host';
export function createEnhanceProvider({onStatus=()=>{},native=globalThis.endyIdeaNativeAI,timeoutMs=120000}={}){
 const available=typeof native==='function';
 let active=null,inflight=false;
 function cancel(reason='Generation cancelled.'){
  if(active)active(Error(reason));
 }
 function generate(instruction,max){
  if(!available)return Promise.reject(Error('Open the native Perchance edition to use automatic enhancement.'));
  if(inflight)return Promise.reject(Error('A previous native request is still finishing. Try again after it completes, or reload the host if it remains stuck.'));
  if(typeof instruction!=='string'||!instruction.trim()||instruction.length>6000||![240,1000].includes(max))return Promise.reject(Error('Invalid enhancement request.'));
  inflight=true;
  return new Promise((resolve,reject)=>{
   let settled=false,timer=null;
   const finish=(error,value)=>{
    if(settled)return;settled=true;clearTimeout(timer);active=null;
    if(error)reject(error);else resolve(value);
   };
   active=finish;
   timer=setTimeout(()=>finish(Error('Generation timed out. Use manual fallback or reload the host.')),timeoutMs);
   onStatus('Generating with Perchance…');
   Promise.resolve().then(()=>native(instruction)).then(value=>{
    const text=typeof value==='string'?value.trim():'';
    if(!text||text.length>max){finish(Error('Empty or oversized response. Existing description retained.'));return;}
    finish(null,text);
   },e=>finish(Error('Perchance: '+(e?.message||'Generation unsuccessful.')))).finally(()=>{inflight=false;});
  });
 }
 return {available,generate,cancel};
}
