# ENDY Idea Enhance — text service popup (DEV trial)

GitHub Pages is the single Idea Studio workspace. Perchance runs only the native text plugin. No UI loader, nested iframe, creative state, Card or Studio Bridge integration. The popup opens from the user's Enhance click and returns just the requested description. The client closes the popup after a validated result, error or cancellation. Closing the window does not guarantee cancellation on the AI server.

## Lists

~~~perchance
title = ENDY Idea Enhance Host
ai = {import:ai-text-plugin}
~~~

## HTML — replace the entire existing HTML

~~~html
<div style="font:14px system-ui;padding:20px;color:#d9b477;background:#101318"><strong>ENDY · Text service</strong><p id="endyHostStatus" role="status">Starting…</p></div>
<script>
(() => {
 const ORIGIN='https://ndivia.github.io',PROTOCOL='endy.enhance/1';
 const status=document.getElementById('endyHostStatus');
 let busy=false;
 function engine(){
  if(typeof root!=='undefined'&&typeof root.ai==='function')return options=>root.ai(options);
  if(typeof ai==='function')return options=>ai(options);
  return null;
 }
 function send(target,type,id,extra={}){target.postMessage({protocol:PROTOCOL,type,id,...extra},ORIGIN);}
 status.textContent=window.opener?'Waiting for Idea Studio…':'Open Idea Studio and click Enhance.';
 window.addEventListener('message',async event=>{
  const d=event.data,target=window.opener;
  if(!target||event.source!==target||event.origin!==ORIGIN||!d||d.protocol!==PROTOCOL||typeof d.id!=='string'||!/^[a-f0-9-]{36}$/i.test(d.id))return;
  if(d.type==='ping'){if(engine()&&!busy)send(target,'ready',d.id);return;}
  if(d.type!=='generate')return;
  const native=engine();
  if(!native||busy||typeof d.instruction!=='string'||!d.instruction.trim()||d.instruction.length>6000||![240,1000].includes(d.max)){send(target,'error',d.id);return;}
  busy=true;status.textContent='Generating description…';
  try{
   const response=await native({instruction:()=>d.instruction});
   if(response?.stopReason==='error')throw Error('AI generation failed');
   const text=typeof response==='string'?response:response?.generatedText??response?.text??'';
   if(typeof text!=='string'||!text.trim()||text.trim().length>d.max)throw Error('Empty or oversized response');
   status.textContent='Returning description to Idea Studio…';
   send(target,'result',d.id,{text:text.trim()});
   // The opener closes the popup after validating the result.
  }catch(e){status.textContent='Generation unsuccessful: '+(e?.message||'Unknown error');send(target,'error',d.id);}
  finally{busy=false;}
 });
})();
</script>
~~~

## Browser acceptance

Save the generator. Open https://ndivia.github.io/endy-idea-studio-dev/ and refresh. Click Enhance with a simple idea. Confirm the popup opens at the exact observed frame origin, retains window.opener, the native plugin generates, and the result arrives in the existing result textarea. Verify Alternative and Apply. If the direct frame URL redirects, the origin changes or the opener is severed, stop and inspect the actual behavior; do not broaden trust or bypass service restrictions. The manual fallback is retained. The standalone Perchance plugin has worked; this popup integration has not yet been verified in a real browser.
