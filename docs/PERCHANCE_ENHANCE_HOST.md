# ENDY Idea Studio — Native Perchance host

The iframe experiment successfully connected but the native text generation stalled. Use the same native-host pattern previously tested in Vision Studio: run the plugin in the Perchance document, load the UI from GitHub, and call the plugin directly. No nested provider iframe, popup, shared Studio Bridge, or new repository.

## Lists (keep unchanged)

~~~perchance
title = ENDY Idea Studio
ai = {import:ai-text-plugin}
~~~

## HTML (replace the entire diagnostic HTML)

~~~html
<div id="endyIdeaRoot">Loading ENDY Idea Studio…</div>
<script>
window.endyIdeaNativeAI = async function(instruction) {
  let engine;
  if (typeof root !== "undefined" && typeof root.ai === "function") {
    engine = options => root.ai(options);
  } else if (typeof ai === "function") {
    engine = options => ai(options);
  } else {
    throw new Error("AI Text Plugin unavailable");
  }
  const response = await engine({
    instruction: () => instruction
  });
  if (response?.stopReason === "error") {
    throw new Error("AI generation failed");
  }
  const text = typeof response === "string"
    ? response
    : response?.generatedText ?? response?.text ?? "";
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Empty AI response");
  }
  return text.trim();
};
</script>
<script src="https://ndivia.github.io/endy-idea-studio-dev/native/loader.js?v=1"></script>
~~~

Save and open the generator outside edit mode. The normal Perchance user-facing entry is https://perchance.org/endy-idea-enhance-host . Test Idea Generator → Custom Idea / Enhance → Porto → Enhance, then Alternative and Apply. The GitHub Pages edition remains standalone with manual fallback and a link to this native edition. No other repository was modified.

The direct adapter and loader are candidates: the real Perchance browser test is required. Cancel and timeout discard the local response; the native service may still be processing. No second request is allowed until the first native call settles, or the host is reloaded.
