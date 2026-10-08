'use client';

import { Compass, Clock, ShieldCheck, ArrowRight } from 'lucide-react';

interface OnboardingScreenProps {
  title: string;
  description?: string;
  estimatedTime?: string;
  onStart: () => void;
  isLoading?: boolean;
}

export function OnboardingScreen({
  title,
  description,
  estimatedTime = '3 min',
  onStart,
  isLoading = false,
}: OnboardingScreenProps) {
  return (
    <div className="flex-1 flex flex-col justify-between p-6 max-w-md mx-auto w-full text-left safe-pt safe-pb animate-fade-in">
      {/* Header com branding Experiê */}
      <div className="flex items-center gap-2.5 pt-4">
        <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
          <Compass className="w-4 h-4" />
        </div>
        <span className="font-urbanist lowercase font-semibold text-lg tracking-tight text-white">experie</span>
      </div>

      {/* Conteúdo Central Acolhedor */}
      <div className="my-auto space-y-6 py-8">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-zinc-900 border border-zinc-800 text-indigo-400">
            <Clock className="w-3.5 h-3.5" />
            Leva cerca de {estimatedTime}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
            {title}
          </h1>
          {description && (
            <p className="text-zinc-400 text-sm leading-relaxed pt-1">
              {description}
            </p>
          )}
        </div>

        {/* Card explicativo do Mom Test */}
        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-2.5">
          <div className="flex items-center gap-2 text-zinc-300 text-xs font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            Bate-papo informal e direto ao ponto
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed pl-6">
            Não existem respostas certas ou erradas. Queremos apenas ouvir como é a sua rotina real de saídas e restaurantes em São Paulo.
          </p>
        </div>
      </div>

      {/* Botão de Ação */}
      <div className="w-full pb-6">
        <button
          onClick={onStart}
          disabled={isLoading}
          className="w-full py-4 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white font-medium text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>Iniciar conversa</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
