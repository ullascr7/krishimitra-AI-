import { useEffect, useRef, useState } from 'react';
import {
  Loader2,
  MessageSquare,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ChatMessage,
  ClusterProfile,
  FarmInputs,
  Language,
  LeafScanResult,
  YieldPrediction,
} from '../types/agri';
import { formatCropLabel } from '../data/agriData';
import type { Translations } from '../data/i18n';
import { answerWithOfflineDataset } from '../data/kisanChatDataset';
import { sendChatMessage } from '../services/mlApi';

interface ChatDrawerProps {
  open: boolean;
  onClose: () => void;
  inputs: FarmInputs;
  prediction: YieldPrediction;
  cluster: ClusterProfile;
  leafResult: LeafScanResult | null;
  language: Language;
  t: Translations;
}

function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('• ');
        const clean = isBullet ? trimmed.slice(2) : trimmed;
        const parts = clean.split(/(\*\*[^*]+\*\*)/g);
        const content = parts.map((part, pIdx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={pIdx} className="font-semibold text-[#0F172A]">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <span key={pIdx}>{part}</span>
          )
        );
        return isBullet ? (
          <div key={i} className="flex gap-2">
            <span className="text-emerald-600 font-bold shrink-0">•</span>
            <span>{content}</span>
          </div>
        ) : (
          <p key={i}>{content}</p>
        );
      })}
    </div>
  );
}

export function ChatDrawer({
  open,
  onClose,
  inputs,
  prediction,
  cluster,
  leafResult,
  language,
  t,
}: ChatDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, sending]);

  if (!open) return null;

  const cropDisplay = formatCropLabel(inputs.crop, language);

  const farmContext = {
    crop: inputs.crop,
    region: inputs.region,
    nitrogen: inputs.nitrogen,
    phosphorus: inputs.phosphorus,
    potassium: inputs.potassium,
    ph: inputs.ph,
    temperature: inputs.temperature,
    humidity: inputs.humidity,
    rainfall: inputs.rainfall,
    predictedYield: prediction.predictedYield,
    regionalAvgYield: prediction.regionalAvg,
    healthStatus: prediction.healthStatus,
    riskLevel: prediction.riskLevel,
    clusterName: cluster.name,
    leafDiagnosis: leafResult?.diseaseLabel,
    leafConfidence: leafResult?.confidence,
    leafSeverity: leafResult?.severity,
  };

  const appendAssistantReply = (history: ChatMessage[], replyText: string) => {
    setMessages([
      ...history,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const handleSend = async (promptText?: string, forceInstant = false) => {
    const text = (promptText ?? draft).trim();
    if (!text || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setDraft('');

    const localMatch = answerWithOfflineDataset(text, {
      inputs,
      prediction,
      cluster,
      leafResult,
      language,
    });

    // Always answer the 3 quick questions and confident farming questions instantaneously offline (zero rate limits!)
    if (forceInstant || localMatch.confident) {
      appendAssistantReply(nextHistory, localMatch.reply);
      return;
    }

    // For open-ended questions, try live AI silently and fall back to our 15-crop dataset on 429/503/network error
    setSending(true);
    try {
      const reply = await sendChatMessage({
        message: text,
        history: messages,
        farmContext,
        language,
      });
      appendAssistantReply(nextHistory, reply);
    } catch {
      appendAssistantReply(nextHistory, localMatch.reply);
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end no-print"
      role="dialog"
      aria-modal="true"
      aria-label={t.chatTitle}
    >
      <div
        className="absolute inset-0 bg-[#0F2A1D]/35"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md h-full bg-[#F5F8F5] text-[#0F172A] border-l border-emerald-950/10 shadow-2xl flex flex-col">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-[#0D6B2E] text-white flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/18 flex items-center justify-center shrink-0 mt-0.5">
              <MessageSquare className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold">{t.chatTitle}</h3>
              <p className="text-[11px] text-emerald-100 mt-0.5 leading-snug">
                {t.chatSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => setMessages([])}
                title="Clear conversation"
                className="p-2 rounded-lg text-emerald-100 hover:bg-white/15 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close chat"
              className="p-2 rounded-lg text-emerald-100 hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Active context bar */}
        <div className="px-5 py-2.5 bg-white border-b border-slate-200/80 text-[11px] text-slate-600 tabular-nums truncate">
          {cropDisplay} · {inputs.region} · {prediction.predictedYield.toFixed(2)} t/ha · {cluster.shortName}
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.length === 0 && (
            <div className="space-y-4 py-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                Ask any question about your <strong>{cropDisplay}</strong> plot in{' '}
                <strong>{inputs.region}</strong>. Answers use your soil NPK, live weather, predicted yield, and latest leaf scan — working instantly offline too.
              </p>
              <div className="space-y-2">
                <p className="text-[11px] font-semibold text-slate-500">Quick questions (instant answers)</p>
                <div className="flex flex-col gap-2">
                  {t.quickPrompts.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void handleSend(q, true)}
                      className="text-left px-3.5 py-2.5 text-xs font-semibold text-[#0F2A1D] bg-white hover:bg-[#EBF7EC] border border-slate-200 hover:border-[#0D6B2E]/40 rounded-xl transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-3 text-xs ${
                  msg.role === 'user'
                    ? 'bg-[#0D6B2E] text-white'
                    : 'bg-white text-slate-700 border border-slate-200/80 shadow-xs'
                }`}
              >
                {msg.role === 'assistant' ? (
                  renderFormattedText(msg.text)
                ) : (
                  <p className="leading-relaxed">{msg.text}</p>
                )}
              </div>
              <span className="mt-1 px-1 text-[10px] text-slate-400 tabular-nums">
                {msg.timestamp}
              </span>
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-500 px-1">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0D6B2E]" />
              Preparing helpful advice...
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input Composer */}
        <div className="p-4 bg-white border-t border-slate-200/80 space-y-2.5">
          {messages.length > 0 && (
            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {t.quickPrompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => void handleSend(q, true)}
                  className="px-2.5 py-1 text-[11px] font-semibold text-[#0D6B2E] bg-[#EBF7EC] hover:bg-[#d8efdb] rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t.chatPlaceholder}
              className="flex-1 px-3.5 py-2.5 text-sm bg-[#F5F8F5] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D6B2E]/30 focus:border-[#0D6B2E]"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              aria-label="Send message"
              className="h-10 w-10 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] disabled:opacity-45 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
