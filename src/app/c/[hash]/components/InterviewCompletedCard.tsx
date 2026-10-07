'use client';

import { useState } from 'react';
import { Heart, Send, CheckCircle2 } from 'lucide-react';

interface InterviewCompletedCardProps {
  sessionId: string;
  campaignHash: string;
  contactPrompt?: string;
  onLeadSubmitted?: () => void;
}

export function InterviewCompletedCard({
  sessionId,
  campaignHash,
  contactPrompt,
  onLeadSubmitted,
}: InterviewCompletedCardProps) {
  const [contactType, setContactType] = useState<'whatsapp' | 'email'>('whatsapp');
  const [contactValue, setContactValue] = useState('');
  const [consent, setConsent] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactValue.trim()) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          contact_type: contactType,
          contact_value: contactValue.trim(),
          consent,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Falha ao salvar contato.');
      }

      setSubmitted(true);
      // Grava no localStorage para prevenir duplicação
      try {
        localStorage.setItem(`experie_completed_${campaignHash}`, 'true');
      } catch {
        // Ignora erro em browsers com cookies restritos
      }

      if (onLeadSubmitted) {
        onLeadSubmitted();
      }
    } catch (err) {
      setErrorMessage((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full my-6 p-5 rounded-3xl bg-zinc-950 border border-zinc-800/80 space-y-4 animate-fade-in shadow-xl">
      <div className="flex items-center gap-2.5 text-indigo-400">
        <Heart className="w-5 h-5 fill-indigo-500/20" />
        <h3 className="font-semibold text-sm text-white">Muito obrigado pelo bate-papo!</h3>
      </div>

      <p className="text-xs text-zinc-300 leading-relaxed">
        {contactPrompt ||
          'Se você quiser ser um dos primeiros a experimentar o Experiê e descobrir novos lugares em SP, deixe seu contato abaixo:'}
      </p>

      {submitted ? (
        <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-center gap-2.5 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>Contato salvo! Entraremos em contato em breve para novidades.</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Seletor WhatsApp / Email */}
          <div className="flex rounded-xl bg-zinc-900 p-1 border border-zinc-800 text-xs">
            <button
              type="button"
              onClick={() => setContactType('whatsapp')}
              className={`flex-1 py-1.5 rounded-lg font-medium transition-all ${
                contactType === 'whatsapp'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              WhatsApp
            </button>
            <button
              type="button"
              onClick={() => setContactType('email')}
              className={`flex-1 py-1.5 rounded-lg font-medium transition-all ${
                contactType === 'email'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              E-mail
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type={contactType === 'email' ? 'email' : 'tel'}
              value={contactValue}
              onChange={(e) => setContactValue(e.target.value)}
              placeholder={contactType === 'whatsapp' ? '(11) 99999-9999' : 'seu@email.com'}
              required
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <button
              type="submit"
              disabled={isSubmitting || !contactValue.trim()}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium flex items-center gap-1.5 transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
            >
              {isSubmitting ? (
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Enviar</span>
                  <Send className="w-3 h-3" />
                </>
              )}
            </button>
          </div>

          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-zinc-700 text-indigo-600 focus:ring-0 bg-zinc-900"
            />
            <span className="text-[11px] text-zinc-400 leading-tight">
              Aceito receber novidades e convites para testes do Experiê.
            </span>
          </label>

          {errorMessage && (
            <p className="text-[11px] text-rose-400">{errorMessage}</p>
          )}
        </form>
      )}
    </div>
  );
}
