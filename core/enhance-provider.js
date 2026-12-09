// Optional native text provider; not the shared ENDY Studio Bridge.
// DEV trial: actual frame URL reported after a successful native AI test.
// Live cross-origin embedding and stability across reloads still need browser verification.
export const HOST_URL='https://815aefcc523f3cbdfe2ccbbc1c4f1134.perchance.org/endy-idea-enhance-host';
const PROTOCOL='endy.enhance/1';
export function hostConfig(url=HOST_URL){
 if(!url)return null;
 const u=new URL(url);
 if(u.protocol!=='https:'||u.username||u.password||!u.hostname.endsWith('.perchance.org')||u.hostname==='text-generation.perchance.org'||u.pathname==='/')throw Error('Use an exact HTTPS Perchance generator frame URL.');
 return {url:u.href,origin:u.origin};
}
export function acceptsMessage(e,source,origin,id){
 const d=e.data;return !!source&&e.source===source&&e.origin===origin&&d&&typeof d==='object'&&d.protocol===PROTOCOL&&d.id===id&&['ready','result','error'].includes(d.type);
}
export function createEnhanceProvider({mount,config=hostConfig(),onStatus=()=>{}}){
 let current=null;
 function cancel(reason='Generation cancelled.'){if(current)current(Error(reason));}
 function generate(instruction,max){
  if(!config)return Promise.reject(Error('Perchance host is not configured.'));
  if(current)return Promise.reject(Error('Generation already in progress.'));
  if(typeof instruction!=='string'||!instruction.trim()||instruction.length>6000||![240,1000].includes(max))return Promise.reject(Error('Invalid enhancement request.'));
  return new Promise((resolve,reject)=>{
   const id=crypto.randomUUID(),frame=document.createElement('iframe');
   frame.title='Perchance text provider';frame.src=config.url;frame.style.cssText='display:block;width:100%;height:100px;border:0;border-radius:6px;';frame.tabIndex=-1;
   let sent=false,done=false,poll=null,timeout=null;
   const finish=(error,value)=>{
    if(done)return;done=true;clearInterval(poll);clearTimeout(timeout);window.removeEventListener('message',receive);frame.remove();mount.hidden=true;current=null;
    if(error)reject(error);else resolve(value);
   };
   function receive(e){
    if(done||!acceptsMessage(e,frame.contentWindow,config.origin,id))return;
    const d=e.data;
    if(d.type==='ready'&&!sent){
     sent=true;clearInterval(poll);clearTimeout(timeout);onStatus('Generating with Perchance…');
     timeout=setTimeout(()=>finish(Error('Generation timed out. Manual fallback is available.')),120000);
     frame.contentWindow.postMessage({protocol:PROTOCOL,type:'generate',id,instruction,max},config.origin);
    }else if(d.type==='result'&&sent){
     const result=typeof d.text==='string'?d.text.trim():'';
     if(!result||result.length>max){finish(Error('Empty or oversized response. Existing description retained.'));return;}
     finish(null,result);
    }else if(d.type==='error'&&sent)finish(Error('Perchance generation unsuccessful. Manual fallback is available.'));
   }
   function ping(){if(frame.contentWindow)frame.contentWindow.postMessage({protocol:PROTOCOL,type:'ping',id},config.origin);}
   current=finish;window.addEventListener('message',receive);mount.hidden=false;mount.replaceChildren(frame);onStatus('Connecting to Perchance…');
   poll=setInterval(ping,600);timeout=setTimeout(()=>finish(Error('Perchance host did not respond. Manual fallback is available.')),25000);
  });
 }
 return {available:!!config,generate,cancel};
}
