// Text-only service popup. Idea Studio remains on GitHub Pages.
// This is NOT the shared ENDY Studio Bridge.
export const HOST_URL='https://815aefcc523f3cbdfe2ccbbc1c4f1134.perchance.org/endy-idea-enhance-host';
export const HOST_ORIGIN='https://815aefcc523f3cbdfe2ccbbc1c4f1134.perchance.org';
const PROTOCOL='endy.enhance/1';
export function createEnhanceProvider({onStatus=()=>{},timeoutMs=120000}={}){
 let active=null,diagnosticPopup=null;
 const available=typeof window.open==='function';
 function cancel(reason='Generation cancelled.'){if(active)active(Error(reason));else if(diagnosticPopup){try{diagnosticPopup.close();}catch{}diagnosticPopup=null;}}
 function generate(instruction,max){
  if(!available)return Promise.reject(Error('Service window unavailable. Use manual fallback.'));
  if(active)return Promise.reject(Error('Generation already in progress.'));
  if(typeof instruction!=='string'||!instruction.trim()||instruction.length>6000||![240,1000].includes(max))return Promise.reject(Error('Invalid enhancement request.'));
  // Open synchronously from Enhance/Alternative user gesture. Never send text in URL.
  if(diagnosticPopup){try{diagnosticPopup.close();}catch{}diagnosticPopup=null;}
  const id=crypto.randomUUID();
  const popup=window.open(HOST_URL,'endyEnhance_'+id,'popup,width=460,height=300');
  if(!popup)return Promise.reject(Error('Perchance service window blocked. Allow popups for Idea Studio or use manual fallback.'));
  return new Promise((resolve,reject)=>{
   let done=false,sent=false,seen=false,interval=null,timeout=null;
   const finish=(error,value)=>{
    if(done)return;done=true;clearInterval(interval);clearTimeout(timeout);
    window.removeEventListener('message',receive);active=null;
    // Leave failed service window visible for inspection. Success/cancel still closes it.
    if(error&&error.message!=='Generation cancelled.'){diagnosticPopup=popup;}else{try{if(!popup.closed)popup.close();}catch{}}
    if(error)reject(error);else resolve(value);
   };
   function receive(e){
    const d=e.data;
    if(done||e.source!==popup||e.origin!==HOST_ORIGIN||!d||d.protocol!==PROTOCOL||d.id!==id)return;
    if(d.type==='boot'&&!sent){
     if(!seen){seen=true;onStatus('Connected to Perchance; waiting for AI Text Plugin…');}
    }else if(d.type==='ready'&&!sent){
     sent=true;clearTimeout(timeout);onStatus('Generating with Perchance…');
     timeout=setTimeout(()=>finish(Error('Generation timed out. Use manual fallback or try again.')),timeoutMs);
     try{popup.postMessage({protocol:PROTOCOL,type:'generate',id,instruction,max},HOST_ORIGIN);}catch{finish(Error('Could not send request to Perchance.'));}
    }else if(d.type==='result'&&sent){
     const result=typeof d.text==='string'?d.text.trim():'';
     if(!result||result.length>max){finish(Error('Empty or oversized response. Existing description retained.'));return;}
     finish(null,result);
    }else if(d.type==='error'&&sent){
     finish(Error('Perchance could not complete generation. Use manual fallback or try again.'));
    }
   }
   function tick(){
    try{
     if(popup.closed){finish(Error('Perchance service window closed before returning a result.'));return;}
     if(!sent)popup.postMessage({protocol:PROTOCOL,type:'ping',id},HOST_ORIGIN);
    }catch{finish(Error('Perchance service connection unavailable.'));}
   }
   active=finish;window.addEventListener('message',receive);
   onStatus('Connecting to Perchance…');
   timeout=setTimeout(()=>finish(Error(seen?'Perchance connected, but AI Text Plugin is not ready. Inspect the open service window.':'No reply from Perchance host. Inspect the open service window for its address and diagnostic status.')),25000);
   interval=setInterval(tick,600);
  });
 }
 return {available,generate,cancel};
}
