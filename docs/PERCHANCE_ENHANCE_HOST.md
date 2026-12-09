# ENDY Idea Enhance — diagnostic 2 (DEV)

Single GitHub Idea workspace, text-only native Perchance service popup. On failure the popup remains open for inspection. The host reports its actual URL, opener presence, plugin readiness and accepted ping count; boot is sent only to the exact trusted opener/origin. A reply is required before any creative text is sent. No shared Studio Bridge changes.

## Lists

~~~perchance
title = ENDY Idea Enhance Host
ai = {import:ai-text-plugin}
~~~

## HTML — copy ONLY this block into the HTML panel

~~~html
<div style="font:14px system-ui;padding:16px">
  <h3>ENDY Text Service — diagnostic 2</h3>
  <p id="hostState">HTML loaded; JavaScript not started.</p>
  <p>Origin: <span id="hostOrigin">—</span></p>
  <p>Opener: <span id="hostOpener">—</span></p>
  <p>AI plugin: <span id="hostAI">—</span></p>
  <p>Requests received: <span id="hostPings">0</span></p>
  <button id="hostTest" type="button">Test AI</button>
  <pre id="hostResult" style="white-space:pre-wrap"></pre>
</div>
<script>
var allowedOrigin = "https://ndivia.github.io";
var protocol = "endy.enhance/1";
var busy = false;
var pings = 0;
var state = document.getElementById("hostState");

document.getElementById("hostOrigin").textContent = location.href;
document.getElementById("hostOpener").textContent = window.opener ? "YES" : "NO";
state.textContent = "JavaScript running";

function nativeAI() {
  if (typeof root !== "undefined" && typeof root.ai === "function") {
    return options => root.ai(options);
  }
  if (typeof ai === "function") {
    return options => ai(options);
  }
  return null;
}

function checkPlugin() {
  var available = !!nativeAI();
  document.getElementById("hostAI").textContent = available ? "READY" : "WAITING";
  return available;
}

async function generateText(instruction) {
  var engine = nativeAI();
  if (!engine) throw new Error("AI Text Plugin unavailable");
  var response = await engine({instruction: () => instruction});
  if (response?.stopReason === "error") throw new Error("AI generation failed");
  var text = typeof response === "string" ? response : response?.generatedText ?? response?.text ?? "";
  if (typeof text !== "string" || !text.trim()) throw new Error("Empty AI response");
  return text.trim();
}

function send(target, type, id, extra) {
  target.postMessage(Object.assign({protocol:protocol,type:type,id:id},extra || {}),allowedOrigin);
}

window.addEventListener("message", async function(event) {
  var d = event.data;
  if (!window.opener || event.source !== window.opener ||
      event.origin !== allowedOrigin || !d ||
      d.protocol !== protocol || typeof d.id !== "string" ||
      !/^[a-f0-9-]{36}$/i.test(d.id)) return;

  if (d.type === "ping") {
    pings++;
    document.getElementById("hostPings").textContent = pings;
    if (!busy) state.textContent = "Idea Studio connected";
    send(event.source,"boot",d.id);
    if (checkPlugin() && !busy) send(event.source,"ready",d.id);
    return;
  }

  if (d.type !== "generate") return;
  if (busy || typeof d.instruction !== "string" || !d.instruction.trim() ||
      d.instruction.length > 6000 || (d.max !== 240 && d.max !== 1000)) {
    send(event.source,"error",d.id);
    return;
  }

  busy = true;
  state.textContent = "Generating...";
  try {
    var text = await generateText(d.instruction);
    document.getElementById("hostResult").textContent = text;
    if (text.length > d.max) throw new Error("Response too long");
    state.textContent = "Returning description";
    send(event.source,"result",d.id,{text:text});
  } catch (e) {
    state.textContent = "Error: " + e.message;
    send(event.source,"error",d.id);
  } finally { busy = false; }
});

document.getElementById("hostTest").onclick = async function() {
  if (busy) return;
  busy = true;
  state.textContent = "Testing native AI...";
  try {
    document.getElementById("hostResult").textContent = await generateText("Describe a coastal harbor in 40 English words, using visual details only.");
    state.textContent = "Native AI test completed";
  } catch (e) { state.textContent = "Error: " + e.message; }
  finally { busy = false; }
};
checkPlugin();
setInterval(checkPlugin, 500);
</script>
~~~

## Test

Save; first open the Perchance generator outside edit mode. Confirm JavaScript running and AI READY. Opener NO is normal when opened directly. Test AI optionally. Then open the GitHub DEV workspace, refresh, click Enhance. Inspect the service popup if the request times out. Report its actual URL, opener, AI and requests received. Do not broaden origin trust. A zero count can indicate wrong origin, wrong window, failure to initialize or missing opener. Browser testing remains pending.
