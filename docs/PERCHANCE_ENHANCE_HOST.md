# ENDY Enhance — native Perchance host (candidate)

Text generation only, separate from Studio Bridge and Card transport. Use the native AI Text Plugin; do not call private generation endpoints. Verify that the service permits embedding and that the actual frame origin is stable before activating. Keep HOST_URL null until then.

## Lists panel

~~~perchance
ai = {import:ai-text-plugin}
~~~

## HTML panel

~~~html
<div id="providerStatus" role="status" style="font:14px system-ui;padding:8px">ENDY Enhance · Starting native text provider…</div>
<script>
(() => {
 const PARENT_ORIGIN='https://ndivia.github.io',PROTOCOL='endy.enhance/1';
 const status=document.getElementById('providerStatus');
 let busy=false;
 const nativeAI=()=>typeof root!=='undefined'&&typeof root.ai==='function'?root.ai:typeof ai==='function'?ai:null;
 const send=(type,id,extra={})=>window.parent.postMessage({protocol:PROTOCOL,type,id,...extra},PARENT_ORIGIN);
 function ready(){const yes=!!nativeAI();if(!busy)status.textContent=yes?'ENDY Enhance · Native text provider ready':'ENDY Enhance · Waiting for AI Text Plugin';return yes;}
 const ticker=setInterval(()=>{if(ready())clearInterval(ticker);},500);ready();
 window.addEventListener('message',async event=>{
  const d=event.data;
  if(window.parent===window||event.source!==window.parent||event.origin!==PARENT_ORIGIN||!d||d.protocol!==PROTOCOL||typeof d.id!=='string'||!/^[a-f0-9-]{36}$/i.test(d.id))return;
  if(d.type==='ping'){if(ready())send('ready',d.id);return;}
  if(d.type!=='generate')return;
  if(busy||typeof d.instruction!=='string'||!d.instruction.trim()||d.instruction.length>6000||![240,1000].includes(d.max)){send('error',d.id);return;}
  const aiFunction=nativeAI();if(!aiFunction){send('error',d.id);return;}
  busy=true;status.textContent='ENDY Enhance · Generating…';
  try{
   const response=await aiFunction({instruction:d.instruction});
   const text=typeof response==='string'?response:response?.generatedText??response?.text;
   if(typeof text!=='string'||!text.trim()||text.trim().length>d.max)throw Error('Invalid result length');
   send('result',d.id,{text:text.trim()});status.textContent='ENDY Enhance · Completed';
  }catch{send('error',d.id);status.textContent='ENDY Enhance · Generation unsuccessful';}
  finally{busy=false;}
 });
})();
</script>
~~~

## Activation

1. Save a dedicated generator (suggested name: endy-idea-enhance-host).
2. Inspect its actual generator iframe URL in the browser, verify the exact origin across reloads, and check embedding and native plugin behavior. Do not use wildcard origins or the generic wrapper URL. If embedding is restricted, leave automatic mode disabled.
3. Set HOST_URL in core/enhance-provider.js to the verified generator frame URL.
4. Test harbor generation, alternative, cancellation, timeout, changing subject, and Apply. Automatic results never modify the scene.
5. The client sends only the prepared instruction and request identifier on explicit click. No Card, images or unrelated scene data. Existing manual generation remains available.

Not yet deployed to Perchance; automatic mode deliberately inactive.
