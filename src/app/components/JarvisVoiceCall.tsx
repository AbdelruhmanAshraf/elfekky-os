import { useCallback, useEffect, useRef, useState } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { config } from "../../config/app";
import { ElfekkyCore, type CoreState } from "../../features/dashboard/components/ElfekkyCore";
import {
  sendGeminiLiveAudio,
  sendGeminiLiveText,
  startGeminiLive,
  stopGeminiLive,
  subscribeGeminiLive,
} from "../../integrations/geminiLive";
import {
  onLocalVoiceTranscript,
  startLocalVoiceListener,
  stopLocalVoiceListener,
} from "../../integrations/localVoice";

type VoiceMode = "arming" | "armed" | "listening" | "thinking" | "speaking" | "error";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const WAKE_PATTERNS = [
  /\bhey[\s,]+jarvis\b/iu,
  /\bjarvis\b/iu,
  /(?:هاي|هي|إزيك|ازيك)?\s*(?:يا\s*)?(?:جيرفس|جارفيس|جارفس)/u,
];

const END_PATTERN = /(?:اقفل|انه[يى]|إنه[يى]|خلاص|باي)(?:\s+يا)?\s*(?:جيرفس|جارفيس|جارفس)?|(?:end|stop|close)\s+(?:the\s+)?(?:call|jarvis)/iu;

function cleanTranscript(text: string): string {
  return text
    .replace(/\[(?:BLANK_AUDIO|MUSIC|NOISE)\]/giu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function removeWakePhrase(text: string): { woke: boolean; command: string } {
  for (const pattern of WAKE_PATTERNS) {
    const match = pattern.exec(text);
    if (!match || match.index === undefined) continue;
    const command = `${text.slice(0, match.index)} ${text.slice(match.index + match[0].length)}`
      .replace(/^[\s,.:;!?،؛؟-]+|[\s,.:;!?،؛؟-]+$/gu, "")
      .trim();
    return { woke: true, command };
  }
  return { woke: false, command: text };
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(binary);
}

function pcmToBase64(input: Float32Array, sampleRate: number): string {
  const ratio = sampleRate / 16_000;
  const outputLength = Math.max(1, Math.floor(input.length / ratio));
  const bytes = new Uint8Array(outputLength * 2);
  const view = new DataView(bytes.buffer);
  for (let index = 0; index < outputLength; index += 1) {
    const sourceIndex = Math.min(input.length - 1, Math.floor(index * ratio));
    const sample = Math.max(-1, Math.min(1, input[sourceIndex] ?? 0));
    view.setInt16(index * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
  }
  return bytesToBase64(bytes);
}

function playPcmChunk(base64: string, context: AudioContext, nextStart: { current: number }): void {
  const binary = atob(base64);
  const samples = new Float32Array(Math.floor(binary.length / 2));
  const view = new DataView(new ArrayBuffer(binary.length));
  for (let index = 0; index < binary.length; index += 1) view.setUint8(index, binary.charCodeAt(index));
  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = view.getInt16(index * 2, true) / 0x8000;
  }
  const buffer = context.createBuffer(1, samples.length, 24_000);
  buffer.copyToChannel(samples, 0);
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  const start = Math.max(context.currentTime + 0.02, nextStart.current);
  source.start(start);
  nextStart.current = start + buffer.duration;
}

function coreState(mode: VoiceMode): CoreState {
  if (mode === "arming") return "syncing";
  if (mode === "thinking") return "thinking";
  if (mode === "speaking") return "agentReady";
  if (mode === "error") return "offline";
  return "listening";
}

const MODE_LABEL: Record<VoiceMode, string> = {
  arming: "STARTING GEMINI LIVE",
  armed: "WAKE LISTENER ARMED",
  listening: "سامعك · LISTENING",
  thinking: "بفكر · THINKING",
  speaking: "برد عليك · SPEAKING",
  error: "VOICE OFFLINE",
};

export function JarvisVoiceCall({ open, onOpenChange }: Props) {
  const [mode, setMode] = useState<VoiceMode>("arming");
  const [lastHeard, setLastHeard] = useState("");
  const [error, setError] = useState<string | null>(null);
  const openRef = useRef(open);
  const busyRef = useRef(false);
  const lastTranscriptRef = useRef({ text: "", at: 0 });
  const handleTranscriptRef = useRef<(text: string) => void>(() => undefined);
  const liveActiveRef = useRef(false);
  const liveCleanupRef = useRef<(() => void) | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const playbackTimeRef = useRef(0);
  const pendingLiveTextRef = useRef<string | null>(null);

  useEffect(() => {
    openRef.current = open;
    if (open && !busyRef.current && mode === "armed") setMode("listening");
  }, [mode, open]);

  const resumeListener = useCallback(async () => {
    await startLocalVoiceListener();
    setMode(openRef.current ? "listening" : "armed");
  }, []);

  const stopLive = useCallback(async () => {
    liveActiveRef.current = false;
    audioProcessorRef.current?.disconnect();
    audioSourceRef.current?.disconnect();
    audioProcessorRef.current = null;
    audioSourceRef.current = null;
    audioStreamRef.current?.getTracks().forEach((track) => track.stop());
    audioStreamRef.current = null;
    const context = audioContextRef.current;
    audioContextRef.current = null;
    if (context) await context.close().catch(() => undefined);
    liveCleanupRef.current?.();
    liveCleanupRef.current = null;
    playbackTimeRef.current = 0;
    await stopGeminiLive().catch(() => undefined);
  }, []);

  const startLive = useCallback(async () => {
    if (liveActiveRef.current) return;
    if (config.useMock) {
      setError("المكالمة الصوتية مقفولة في وضع التجربة. فعّل VITE_USE_MOCK=false وأضف مفتاح Gemini جديد محليًا.");
      setMode("error");
      return;
    }
    if (!isTauri()) {
      setError("Voice calling is available in the Elfekky OS desktop app.");
      setMode("error");
      return;
    }
    setError(null);
    setMode("arming");
    try {
      await stopLocalVoiceListener();
      liveCleanupRef.current = await subscribeGeminiLive({
        onAudio: (chunk) => {
          const context = audioContextRef.current;
          if (!context) return;
          setMode("speaking");
          try {
            playPcmChunk(chunk, context, playbackTimeRef);
          } catch (cause) {
            setError(cause instanceof Error ? cause.message : String(cause));
          }
        },
        onInput: (text) => {
          if (text.trim()) {
            setLastHeard(text.trim());
            setMode("listening");
          }
        },
        onOutput: () => setMode("speaking"),
        onError: (message) => {
          setError(message);
          setMode("error");
        },
      });
      await startGeminiLive();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      const context = new AudioContext({ sampleRate: 16_000 });
      await context.resume();
      const source = context.createMediaStreamSource(stream);
      const processor = context.createScriptProcessor(4096, 1, 1);
      processor.onaudioprocess = (event) => {
        if (!liveActiveRef.current) return;
        const channel = event.inputBuffer.getChannelData(0);
        void sendGeminiLiveAudio(pcmToBase64(channel, context.sampleRate)).catch((cause) => {
          if (liveActiveRef.current) setError(cause instanceof Error ? cause.message : String(cause));
        });
      };
      source.connect(processor);
      processor.connect(context.destination);
      audioStreamRef.current = stream;
      audioContextRef.current = context;
      audioSourceRef.current = source;
      audioProcessorRef.current = processor;
      liveActiveRef.current = true;
      setMode("listening");
      const pending = pendingLiveTextRef.current;
      pendingLiveTextRef.current = null;
      if (pending) await sendGeminiLiveText(pending);
    } catch (cause) {
      await stopLive();
      setError(cause instanceof Error ? cause.message : String(cause));
      setMode("error");
      openRef.current = true;
      onOpenChange(true);
    }
  }, [onOpenChange, stopLive]);

  const handleTranscript = useCallback((raw: string) => {
    const transcript = cleanTranscript(raw);
    if (transcript.length < 2 || busyRef.current) return;

    const now = Date.now();
    const previous = lastTranscriptRef.current;
    if (previous.text.toLocaleLowerCase() === transcript.toLocaleLowerCase() && now - previous.at < 6_000) {
      return;
    }
    lastTranscriptRef.current = { text: transcript, at: now };

    const wake = removeWakePhrase(transcript);
    if (!openRef.current) {
      if (!wake.woke) return;
      openRef.current = true;
      onOpenChange(true);
      setLastHeard(transcript);
      pendingLiveTextRef.current = wake.command || null;
      return;
    }

    if (END_PATTERN.test(transcript)) {
      openRef.current = false;
      onOpenChange(false);
      setLastHeard("");
      setMode("armed");
      return;
    }

    const command = wake.woke ? wake.command : transcript;
    if (command) pendingLiveTextRef.current = command;
  }, [onOpenChange]);

  handleTranscriptRef.current = handleTranscript;

  useEffect(() => {
    let cancelled = false;
    let unlisten: (() => void) | undefined;

    const boot = async () => {
      if (!isTauri()) return;
      if (config.useMock) {
        await stopLocalVoiceListener().catch(() => undefined);
        return;
      }
      try {
        unlisten = await onLocalVoiceTranscript((text) => handleTranscriptRef.current(text));
        if (cancelled) {
          unlisten();
          return;
        }
        if (!openRef.current) await resumeListener();
      } catch (cause) {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : String(cause));
        setMode("error");
        onOpenChange(true);
      }
    };

    void boot();
    return () => {
      cancelled = true;
      unlisten?.();
    };
  }, [onOpenChange, resumeListener]);

  useEffect(() => {
    if (open) {
      void startLive();
      return;
    }
    if (liveActiveRef.current) {
      void stopLive().then(() => resumeListener());
    }
  }, [open, resumeListener, startLive, stopLive]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busyRef.current) onOpenChange(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onOpenChange, open]);

  if (!open) {
    return <span className="srOnly" aria-live="polite">{MODE_LABEL[mode]}</span>;
  }

  return (
    <div className="jarvisCallLayer">
      <section className={`jarvisCall mode-${mode}`} role="dialog" aria-modal="true" aria-label="Jarvis voice call">
        <div className="jarvisCallTop">
          <span>GEMINI LIVE · AR / EN</span>
          <button type="button" onClick={() => onOpenChange(false)} disabled={busyRef.current} aria-label="End Jarvis call">
            END CALL
          </button>
        </div>

        <div className="jarvisCallCore">
          <ElfekkyCore
            state={coreState(mode)}
            progress={100}
            sprintProgress={100}
            label={`Jarvis voice call. ${MODE_LABEL[mode]}`}
          />
          <div className="jarvisCallIdentity" aria-hidden="true">
            <strong>JARVIS</strong>
            <span>AI CORE</span>
          </div>
        </div>

        <div className="jarvisVoiceWave" aria-hidden="true">
          {Array.from({ length: 24 }, (_, index) => <span key={index} />)}
        </div>

        <p className="jarvisCallStatus" role="status">{MODE_LABEL[mode]}</p>
        {lastHeard ? <p className="jarvisLastHeard" dir="auto">سمعتك: {lastHeard}</p> : null}
        {error ? <p className="jarvisCallError" dir="auto">{error}</p> : null}
        <p className="jarvisWakeHint" dir="auto">Hey Jarvis · إزيك يا جيرفس</p>
      </section>
    </div>
  );
}
