import { useCallback, useEffect, useRef, useState } from "react";

type Lang = "en-IN" | "hi-IN";

export function useVoiceSearch(onResult: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState<Lang>("en-IN");
  const [transcript, setTranscript] = useState("");
  const [supported, setSupported] = useState(true);
  const recRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setSupported(false); return; }
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = lang;
    rec.onresult = (e: any) => {
      const txt = Array.from(e.results).map((r: any) => r[0].transcript).join("");
      setTranscript(txt);
      if (e.results[e.results.length - 1].isFinal) {
        onResult(txt);
        setListening(false);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    return () => { try { rec.stop(); } catch {} };
  }, [lang, onResult]);

  const start = useCallback(() => {
    if (!recRef.current) return;
    setTranscript("");
    try { recRef.current.start(); setListening(true); } catch {}
  }, []);
  const stop = useCallback(() => { try { recRef.current?.stop(); } catch {} setListening(false); }, []);

  return { listening, transcript, lang, setLang, start, stop, supported };
}
