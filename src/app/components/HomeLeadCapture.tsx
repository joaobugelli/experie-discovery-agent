'use client';

import { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';

export function HomeLeadCapture() {
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [contactType, setContactType] = useState<'whatsapp' | 'email'>('whatsapp');
  const [contactValue, setContactValue] = useState('');
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const submitted = localStorage.getItem('experie_lead_submitted');
      if (submitted === 'true') {
        setHasSubmitted(true);
      }
    } catch {
      // Ignora erro em browsers restritos
    }
  }, []);

  const canSubmit = contactValue.trim().length > 0 && consent && !isSubmitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact_type: contactType,
          contact_value: contactValue.trim(),
          consent,
          source: 'home',
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Falha ao salvar contato.');
      }

      setHasSubmitted(true);
      try {
        localStorage.setItem('experie_lead_submitted', 'true');
      } catch {
        // Ignora erro
      }
    } catch (err) {
      setErrorMessage((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full p-6 rounded-3xl bg-zinc-950 border border-zinc-800/80 space-y-4 text-left shadow-xl">
      {hasSubmitted ? (
        <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-start gap-3 text-xs text-emerald-300">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium text-white">Contato recebido!</p>
            <p className="text-zinc-300 font-normal">
              Obrigado pelo interesse no experie guide. Vamos avisar você quando o acesso antecipado estiver disponível.
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <h3 className="font-medium text-base text-white">Seja um dos primeiros a ter acesso</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-normal">
              O experie guide ainda está em construção. Deixe seu contato para saber quando o acesso antecipado estiver disponível.
            </p>
          </div>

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

          <div>
            <input
              type={contactType === 'email' ? 'email' : 'tel'}
              value={contactValue}
              onChange={(e) => setContactValue(e.target.value)}
              placeholder={contactType === 'whatsapp' ? '(11) 99999-9999' : 'seu@email.com'}
              required
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
            />
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer pt-0.5">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-zinc-700 text-white focus:ring-0 bg-zinc-900 accent-white cursor-pointer"
            />
            <span className="text-[11px] text-zinc-400 leading-snug select-none">
              Aceito receber novidades e convites para ter acesso antecipado ao Experie.
            </span>
          </label>

          {errorMessage && (
            <p className="text-[11px] text-rose-400 leading-relaxed">{errorMessage}</p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className={`w-full py-3 rounded-xl text-xs font-semibold flex items-center justify-center transition-all ${
              canSubmit
                ? 'bg-white text-black hover:bg-zinc-200 cursor-pointer shadow-md'
                : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-zinc-400 border-t-black rounded-full animate-spin" />
            ) : (
              'Quero acesso antecipado'
            )}
          </button>
        </form>
      )}
    </div>
  );
}
