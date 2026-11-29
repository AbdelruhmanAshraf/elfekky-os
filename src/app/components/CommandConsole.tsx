/**
 * Command console — the Core's terminal, not a chat box.
 *
 * Zero radius, no send button, no bubble. A cyan prompt glyph and a blinking 1px
 * caret that hands over to the real caret on focus. It shares the Core's colour
 * because it *is* the Core's input surface.
 *
 * Enter sends text to the configured streaming model route. This is a direct
 * model bridge, not an agent: it has no tools and cannot mutate Elfekky OS.
 */

import { useEffect, useRef, useState } from "react";
import { askLocalModelStream } from "../../integrations/localAi";
import { speakLocalText, transcribeLocalAudio } from "../../integrations/localVoice";

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary);
}

export function CommandConsole() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
  };

  const toggleRecording = async () => {
    if (recording) {
      recorderRef.current?.stop();
      setRecording(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Microphone recording is unavailable in this app window.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4"]
        .find((candidate) => MediaRecorder.isTypeSupported(candidate));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      streamRef.current = stream;
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        setError("Microphone recording failed before transcription.");
        setRecording(false);
        stopStream();
      };
      recorder.onstop = () => {
        const chunks = chunksRef.current;
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        chunksRef.current = [];
        stopStream();
        if (blob.size === 0) {
          setError("Recording was empty. Hold the microphone button longer.");
          return;
        }
        setTranscribing(true);
        setError(null);
        void blob.arrayBuffer()
          .then((buffer) => transcribeLocalAudio(bytesToBase64(new Uint8Array(buffer))))
          .then((transcript) => {
            setValue(transcript);
            inputRef.current?.focus();
          })
          .catch((cause) => setError(cause instanceof Error ? cause.message : String(cause)))
          .finally(() => setTranscribing(false));
      };
      recorder.start();
      setError(null);
      setRecording(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Microphone permission was denied.");
      stopStream();
    }
  };

  const speakReply = async () => {
    if (!reply || speaking) return;
    setSpeaking(true);
    setError(null);
    try {
      await speakLocalText(reply);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setSpeaking(false);
    }
  };

  const submit = async () => {
    const prompt = value.trim();
    if (!prompt || busy) return;
    setBusy(true);
    setError(null);
    try {
      setReply("");
      await askLocalModelStream(prompt, (token) => {
        setReply((current) => `${current ?? ""}${token}`);
      });
      setValue("");
    } catch (cause) {
      setReply(null);
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      className={`console${reply !== null || error ? " hasReply" : ""}`}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      aria-label="Command console"
    >
      {reply !== null || error ? (
        <div className="consoleReplyRow">
          <output className={`consoleReply${error ? " error" : ""}`} aria-live="polite" dir="auto">
            <span aria-hidden="true">{error ? "✕" : "◆"}</span>
            <span>{error ?? reply}</span>
          </output>
          {reply && !error ? (
            <button className="consoleAction" type="button" onClick={() => void speakReply()} disabled={speaking}>
              {speaking ? "speaking…" : "speak"}
            </button>
          ) : null}
        </div>
      ) : null}

      <span className="consoleGlyph" aria-hidden="true">
        ⌁
      </span>

      <span className="consoleField">
        {value.length === 0 ? <span className="caret" aria-hidden="true" /> : null}
        <input
          ref={inputRef}
          className="consoleInput"
          type="text"
          dir="auto"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={busy ? "local model thinking…" : "ask local core"}
          aria-label="Command input for the local model"
          aria-describedby="consoleNote"
          disabled={busy}
          autoComplete="off"
          spellCheck={false}
        />
      </span>

      <span className="consoleNote" id="consoleNote">
          <span>{busy ? "streaming" : transcribing ? "transcribing" : "local model · no tools"}</span>
        <span aria-hidden="true">enter · ⌘K</span>
      </span>
      <button
        className={`consoleMic${recording ? " active" : ""}`}
        type="button"
        onClick={() => void toggleRecording()}
        disabled={busy || transcribing}
        aria-label={recording ? "Stop recording" : "Record a local voice command"}
        title={recording ? "Stop recording" : "Record voice command"}
      >
        {recording ? "■" : "◉"}
      </button>
    </form>
  );
}
