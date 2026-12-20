/* Which model each Engine step calls, on the old Mac path (sahasra) and the cloud engine (ovid-next).
   The constants live in those repos, not here, so this is the one place the Engine tab reads them from:
   update it when a step changes model. A step matches by its id in the engine document, or by its label.
   `same` means both paths call the same model; `none` means the step measures and calls no model;
   `cloudIdle` means the cloud model is built but no run calls it yet, so the map says so beside it. */
const EG_MODELS = [
  { ids: ["ocr"], labels: ["read words"], mac: "google/gemini-3.8-flash", cloud: "@cf/qwen/qwen3.8-27b", cloudIdle: true, cloudNote: "Workers AI, on ovid-next as POST /ocr; no run calls it yet" },
  { ids: ["fit"], labels: ["match fonts"], none: "measured from pixels" },
  { ids: ["analyze"], labels: ["analyze"], none: "measured" },
  { ids: ["study"], labels: ["study"], same: "anthropic/claude-sonnet-5.5" },
  { ids: ["describe"], labels: ["describe photos"], same: "anthropic/claude-sonnet-4-6" },
  { ids: ["detext"], labels: ["remove words"], same: "google/gemini-nano-banana-3", fallback: "google/gemini-nano-banana-2.1", note: "Runs on the Mac only." },
  { ids: ["plan"], labels: ["plan + check"], same: "anthropic/claude-sonnet-5.5" },
  // Writing is where the paths differ. The map may draw it as one step or as a Mac step and a cloud step.
  { ids: ["write"], labels: ["write"], mac: "Stanley's chat model", macNote: "The account's chat model; John's sandbox account is set to anthropic/claude-opus-4-6.", cloud: "google/gemini-3.8-flash" },
  { ids: ["generate"], labels: ["write · mac"], only: "mac", mac: "Stanley's chat model", macNote: "The account's chat model; John's sandbox account is set to anthropic/claude-opus-4-6." },
  { ids: ["cloud"], labels: ["write · cloud"], only: "cloud", cloud: "google/gemini-3.8-flash" },
  { ids: ["judge", "score"], labels: ["judge", "score"], same: "anthropic/claude-sonnet-5.5" },
  // Cloud-only steps on ovid-next (daydream workers/ovid-cloud).
  { ids: ["transcribe"], labels: ["transcribe reels"], only: "cloud", cloud: "@cf/openai/whisper-large-v3-turbo", cloudNote: "Workers AI Whisper, on Stanley's agent worker (sahasra src/agent/transcribe.ts)" },
  { ids: ["faces"], labels: ["who's them"], only: "cloud", cloud: "google/gemini-3.8-flash", cloudNote: "READ_MODEL: finds photos of the creator and checks each against their face (who.ts)" },
  { ids: ["remix"], labels: ["remix plan"], only: "cloud", cloud: "anthropic/claude-sonnet-5.5", cloudNote: "PLAN_MODEL, else STUDY_MODEL" },
  { ids: ["slide-review"], labels: ["script review"], only: "cloud", cloud: "anthropic/claude-sonnet-5.5", cloudNote: "The final judge and the line-by-line fact check; the writer (gemini-3.8-flash) makes the rewrite" },
  { ids: ["readability"], labels: ["readability"], none: "measured from pixels" },
  { ids: ["quality"], labels: ["quality gate"], only: "cloud", cloud: "anthropic/claude-sonnet-5.5", cloudNote: "Its voice and coherence verdict comes from the final judge read; the other checks are measured" },
  { ids: ["comments"], labels: ["comments in"], same: "anthropic/claude-sonnet-5.5", note: "Distils the team's notes into standing rules" },
];
