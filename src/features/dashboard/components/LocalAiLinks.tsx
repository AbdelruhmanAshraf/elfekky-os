const RESOURCES = [
  { label: "Gemini API", detail: "mission model · 3.8 Flash", href: "https://ai.google.dev/gemini-api/docs/models" },
  { label: "Gemini Live", detail: "real-time voice · 3.1 Live", href: "https://ai.google.dev/gemini-api/docs/live-api/get-started-sdk" },
  { label: "whisper.cpp", detail: "local wake listener", href: "https://github.com/ggml-org/whisper.cpp" },
] as const;

export function LocalAiLinks() {
  return (
    <div className="resourcePanel">
      <div className="resourceModel">
        <span className="resourceDot" aria-hidden="true">●</span>
        <span>gemini-3.8-flash</span>
        <span className="resourceMuted">missions · streaming</span>
      </div>
      <div className="resourceModel">
        <span className="resourceDot" aria-hidden="true">●</span>
        <span>gemini-3.1-flash-live-preview</span>
        <span className="resourceMuted">voice · audio streaming</span>
      </div>
      <ul className="resourceList" aria-label="Local AI resources">
        {RESOURCES.map((resource) => (
          <li key={resource.label}>
            <a href={resource.href} target="_blank" rel="noreferrer">
              <span>{resource.label}</span>
              <span>{resource.detail}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
