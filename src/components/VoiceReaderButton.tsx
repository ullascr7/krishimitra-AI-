import { useEffect, useState } from 'react';
import { Square, Volume2, VolumeX } from 'lucide-react';
import type { Language } from '../types/agri';

// Shared active-speaker registry so only one card reads aloud at a time
type SpeakerListener = (activeId: string | null) => void;
let currentActiveId: string | null = null;
const listeners = new Set<SpeakerListener>();

function notifyActive(id: string | null) {
  currentActiveId = id;
  listeners.forEach((fn) => fn(id));
}

export function stopAllSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors in restricted browsers
    }
  }
  notifyActive(null);
}

const LOCALE_BY_LANG: Record<Language, string> = {
  en: 'en-IN',
  kn: 'kn-IN',
  hi: 'hi-IN',
};

const LABELS: Record<Language, { listen: string; stop: string; unsupported: string }> = {
  en: { listen: 'Listen', stop: 'Stop', unsupported: 'Voice not supported' },
  kn: { listen: 'ಆಲಿಸಿ', stop: 'ನಿಲ್ಲಿಸಿ', unsupported: 'ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ' },
  hi: { listen: 'सुनें', stop: 'रोकें', unsupported: 'आवाज़ उपलब्ध नहीं' },
};

function pickBestVoice(voices: SpeechSynthesisVoice[], lang: Language): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const preferredLocale = LOCALE_BY_LANG[lang].toLowerCase();
  const basePrefix = lang.toLowerCase();

  // 1. Exact locale match (e.g., kn-IN, hi-IN, en-IN)
  const exact = voices.find((v) => v.lang.toLowerCase() === preferredLocale);
  if (exact) return exact;

  // 2. Prefix match (e.g., kn, hi, en-US / en-GB)
  const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(basePrefix));
  if (prefix) return prefix;

  // 3. For English, prefer any Indian voice if available
  if (lang === 'en') {
    const anyEn = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (anyEn) return anyEn;
  }

  return null;
}

interface VoiceReaderButtonProps {
  id: string;
  text: string;
  language: Language;
  listenLabel?: string;
  compact?: boolean;
  onStatusMessage?: (msg: string | null) => void;
}

export function VoiceReaderButton({
  id,
  text,
  language,
  listenLabel,
  compact = false,
  onStatusMessage,
}: VoiceReaderButtonProps) {
  const [activeId, setActiveId] = useState<string | null>(currentActiveId);
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  useEffect(() => {
    const listener: SpeakerListener = (nextId) => setActiveId(nextId);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (currentActiveId === id) {
        stopAllSpeech();
      }
    };
  }, [id]);

  const isSpeaking = activeId === id;
  const langLabels = LABELS[language];

  const handleToggle = () => {
    if (!supported) {
      onStatusMessage?.(
        'Voice reading is not supported in this browser. Try Chrome, Edge, or Safari.'
      );
      return;
    }

    if (isSpeaking) {
      stopAllSpeech();
      onStatusMessage?.(null);
      return;
    }

    const cleanText = text.replace(/\s+/g, ' ').trim();
    if (!cleanText) return;

    stopAllSpeech();
    onStatusMessage?.(null);

    const startSpeaking = () => {
      const synth = window.speechSynthesis;
      const utterance = new SpeechSynthesisUtterance(cleanText);
      const targetLocale = LOCALE_BY_LANG[language];
      utterance.lang = targetLocale;
      utterance.rate = 0.92;
      utterance.pitch = 1;

      const voices = synth.getVoices();
      const chosen = pickBestVoice(voices, language);
      if (chosen) {
        utterance.voice = chosen;
        utterance.lang = chosen.lang;
      } else if (voices.length > 0 && (language === 'kn' || language === 'hi')) {
        onStatusMessage?.(
          language === 'kn'
            ? 'Your device has no Kannada voice pack installed — using default reader.'
            : 'Your device has no Hindi voice pack installed — using default reader.'
        );
      }

      utterance.onend = () => {
        if (currentActiveId === id) notifyActive(null);
      };
      utterance.onerror = () => {
        if (currentActiveId === id) notifyActive(null);
      };

      notifyActive(id);
      synth.speak(utterance);
    };

    try {
      const existingVoices = window.speechSynthesis.getVoices();
      if (existingVoices.length === 0) {
        let started = false;
        const onVoices = () => {
          if (started) return;
          started = true;
          window.speechSynthesis.removeEventListener('voiceschanged', onVoices);
          startSpeaking();
        };
        window.speechSynthesis.addEventListener('voiceschanged', onVoices);
        setTimeout(onVoices, 250);
      } else {
        startSpeaking();
      }
    } catch {
      notifyActive(null);
      onStatusMessage?.('Could not start voice playback on this device.');
    }
  };

  if (!supported) {
    return (
      <span
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-400 text-[11px] font-medium"
        title={langLabels.unsupported}
      >
        <VolumeX className="w-3.5 h-3.5" />
        <span>{langLabels.unsupported}</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isSpeaking}
      aria-label={isSpeaking ? langLabels.stop : listenLabel || langLabels.listen}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
        compact ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs'
      } ${
        isSpeaking
          ? 'bg-red-600 hover:bg-red-700 text-white shadow-xs'
          : 'bg-[#EBF7EC] hover:bg-[#0D6B2E] text-[#0D6B2E] hover:text-white border border-[#CDE7D0]'
      }`}
    >
      {isSpeaking ? (
        <>
          <Square className={compact ? 'w-2.5 h-2.5 fill-current' : 'w-3 h-3 fill-current'} />
          <span>{langLabels.stop}</span>
        </>
      ) : (
        <>
          <Volume2 className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          <span>{listenLabel || langLabels.listen}</span>
        </>
      )}
    </button>
  );
}
