import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircle,
  MessageSquare,
  Phone,
  Send,
  X,
} from 'lucide-react';

/**
 * Extracts a valid 10-digit Indian mobile number (starting with 6-9).
 * Accepts formats like "9876543210", "09876543210", "+91 98765 43210".
 */
export function extractIndian10Digit(raw: string): string | null {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (/^[6-9]\d{9}$/.test(digits)) {
    return digits;
  }
  return null;
}

/**
 * Normalizes an Indian phone string to E.164 digits ("91XXXXXXXXXX") for wa.me / sms: / tel:.
 */
export function normalizePhoneDigits(raw: string): string {
  const indian10 = extractIndian10Digit(raw);
  return indian10 ? `91${indian10}` : '';
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = normalizePhoneDigits(phone);
  if (!digits) return '#';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildSmsUrl(phone: string, message: string): string {
  const digits = normalizePhoneDigits(phone);
  if (!digits) return '#';
  return `sms:+${digits}?body=${encodeURIComponent(message)}`;
}

export function buildCallUrl(phone: string): string {
  const digits = normalizePhoneDigits(phone);
  if (!digits) return '#';
  return `tel:+${digits}`;
}

export interface SendMessagePayload {
  title: string;
  recipientName: string;
  defaultRecipientPhone: string;
  requesterPhone?: string;
  message: string;
}

interface SmsResultState {
  ok: boolean;
  text: string;
  provider?: string;
  needsSetup?: boolean;
}

interface SendMessageModalProps {
  payload: SendMessagePayload | null;
  onClose: () => void;
}

export function SendMessageModal({ payload, onClose }: SendMessageModalProps) {
  const [targetPhone, setTargetPhone] = useState('');
  const [messageText, setMessageText] = useState('');
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [smsResult, setSmsResult] = useState<SmsResultState | null>(null);

  useEffect(() => {
    if (!payload) return;
    setTargetPhone(payload.defaultRecipientPhone || payload.requesterPhone || '');
    setMessageText(payload.message);
    setCopied(false);
    setSending(false);
    setSmsResult(null);
  }, [payload]);

  if (!payload) return null;

  const indian10 = extractIndian10Digit(targetPhone);
  const isValidIndiaPhone = indian10 !== null;

  const waUrl = buildWhatsAppUrl(targetPhone, messageText);
  const smsUrl = buildSmsUrl(targetPhone, messageText);
  const telUrl = buildCallUrl(targetPhone);

  const ownerDigits = normalizePhoneDigits(payload.defaultRecipientPhone);
  const requesterDigits = normalizePhoneDigits(payload.requesterPhone || '');
  const currentDigits = indian10 ? `91${indian10}` : '';
  const showSwitchChips =
    requesterDigits.length === 12 &&
    ownerDigits.length === 12 &&
    requesterDigits !== ownerDigits;

  const handleSendDirectSms = async () => {
    if (!indian10 || !messageText.trim() || sending) return;
    setSending(true);
    setSmsResult(null);

    try {
      const resp = await fetch('/api/send-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: `+91${indian10}`,
          message: messageText.trim(),
        }),
      });

      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        provider?: string;
        notice?: string;
        error?: string;
        needsSetup?: boolean;
      };

      if (resp.ok && data.ok) {
        setSmsResult({
          ok: true,
          provider: data.provider,
          text: data.notice || `SMS accepted for +91 ${indian10}.`,
        });
      } else {
        setSmsResult({
          ok: false,
          provider: data.provider,
          needsSetup: Boolean(data.needsSetup),
          text: data.error || 'Could not send free SMS right now. Please use WhatsApp or your phone SMS app.',
        });
      }
    } catch {
      setSmsResult({
        ok: false,
        needsSetup: true,
        text: 'Network error while reaching the SMS service. Please try WhatsApp or your phone SMS app below.',
      });
    } finally {
      setSending(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = messageText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="bg-[#0D6B2E] text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-display font-bold text-base flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-200" />
              {payload.title}
            </h3>
            <p className="text-xs text-emerald-100 mt-0.5">
              India (+91) only · Saved in My Ads
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close send message dialog"
            className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Recipient phone number (India +91 only) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Send Message To (India +91 Mobile Number)
            </label>
            <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-emerald-600/30">
              <span className="px-3 py-2.5 bg-[#EBF7EC] text-[#0D6B2E] text-sm font-bold border-r border-slate-200 shrink-0">
                +91
              </span>
              <input
                type="tel"
                value={targetPhone}
                onChange={(e) => {
                  setTargetPhone(e.target.value);
                  setSmsResult(null);
                }}
                placeholder="98765 43210"
                className="w-full px-3 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none"
              />
            </div>

            {showSwitchChips && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setTargetPhone(payload.defaultRecipientPhone);
                    setSmsResult(null);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                    currentDigits === ownerDigits
                      ? 'bg-[#0D6B2E] text-white'
                      : 'bg-[#EBF7EC] text-[#0D6B2E] hover:bg-[#d7efd9]'
                  }`}
                >
                  {payload.recipientName} ({payload.defaultRecipientPhone})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTargetPhone(payload.requesterPhone || '');
                    setSmsResult(null);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                    currentDigits === requesterDigits
                      ? 'bg-[#0D6B2E] text-white'
                      : 'bg-[#EBF7EC] text-[#0D6B2E] hover:bg-[#d7efd9]'
                  }`}
                >
                  Typed number ({payload.requesterPhone})
                </button>
              </div>
            )}

            {!isValidIndiaPhone && (
              <p className="text-[11px] text-amber-700 font-medium">
                Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.
              </p>
            )}
          </div>

          {/* Pre-filled editable message */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700">
                Message
              </label>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {messageText.length}/480
              </span>
            </div>
            <textarea
              rows={4}
              maxLength={480}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F8F5] border border-emerald-900/15 text-xs sm:text-sm text-slate-800 leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
            />
          </div>

          {/* Primary free direct SMS button (server-side) */}
          <button
            type="button"
            disabled={!isValidIndiaPhone || !messageText.trim() || sending}
            onClick={handleSendDirectSms}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-white transition-colors ${
              isValidIndiaPhone && messageText.trim() && !sending
                ? 'bg-[#0D6B2E] hover:bg-[#0A5424] cursor-pointer'
                : 'bg-slate-300 cursor-not-allowed'
            }`}
          >
            {sending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>Sending SMS to +91 {indian10}...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 shrink-0" />
                <span>Send Free SMS Now (+91 India)</span>
              </>
            )}
          </button>

          {/* Honest result banner */}
          {smsResult && (
            <div
              className={`rounded-xl px-3.5 py-3 text-xs leading-relaxed border flex items-start gap-2.5 ${
                smsResult.ok
                  ? 'bg-[#EBF7EC] border-[#A7D9AE] text-[#0A4D22]'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              {smsResult.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#0D6B2E]" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              )}
              <div className="space-y-1">
                <p className="font-semibold">
                  {smsResult.ok ? 'Request Submitted' : 'Free SMS Not Delivered'}
                </p>
                <p>{smsResult.text}</p>
                {smsResult.needsSetup && (
                  <p className="text-[11px] text-amber-800">
                    For reliable free SMS in India, add a free <strong>TextBee</strong> key (300/month via your Android SIM, no DLT) or <strong>Fast2SMS</strong> key in Settings &gt; Secrets.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Direct instant fallback apps */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={!isValidIndiaPhone}
              onClick={(e) => {
                if (!isValidIndiaPhone) e.preventDefault();
              }}
              className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white transition-colors ${
                isValidIndiaPhone
                  ? 'bg-[#16A34A] hover:bg-[#15803D]'
                  : 'bg-slate-300 pointer-events-none'
              }`}
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp</span>
            </a>

            <a
              href={smsUrl}
              aria-disabled={!isValidIndiaPhone}
              onClick={(e) => {
                if (!isValidIndiaPhone) e.preventDefault();
              }}
              className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors ${
                isValidIndiaPhone
                  ? 'border-[#0D6B2E] text-[#0D6B2E] bg-[#EBF7EC] hover:bg-[#d7efd9]'
                  : 'border-slate-200 text-slate-400 bg-slate-100 pointer-events-none'
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>Phone SMS App</span>
            </a>

            <a
              href={telUrl}
              aria-disabled={!isValidIndiaPhone}
              onClick={(e) => {
                if (!isValidIndiaPhone) e.preventDefault();
              }}
              className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                isValidIndiaPhone
                  ? 'border-slate-200 text-slate-800 hover:bg-slate-50'
                  : 'border-slate-200 text-slate-400 bg-slate-50 pointer-events-none'
              }`}
            >
              <Phone className="w-4 h-4 shrink-0 text-[#0D6B2E]" />
              <span>Call Now</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 shrink-0 text-[#0D6B2E]" />
                  <span className="text-[#0D6B2E]">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0 text-slate-500" />
                  <span>Copy Text</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
