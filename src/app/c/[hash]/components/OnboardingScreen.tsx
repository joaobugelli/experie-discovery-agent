'use client';

import { ShieldCheck } from 'lucide-react';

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
  onStart,
  isLoading = false,
}: OnboardingScreenProps) {
  return (
    <div className="flex-1 flex flex-col justify-between max-w-md mx-auto w-full text-left safe-pb animate-fade-in">
      {/* Header exatamente igual ao do Chat (fonte, tamanho e posição) */}
      <header className="w-full safe-pt">
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <span className="font-urbanist lowercase text-lg font-semibold tracking-tight text-white select-none">
            experie guide
          </span>
        </div>
      </header>

      {/* Conteúdo Central Acolhedor */}
      <div className="my-auto px-5 py-6 space-y-6">
        <div className="space-y-3">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-snug">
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
      <div className="w-full px-5 pb-6">
        <button
          onClick={onStart}
          disabled={isLoading}
          className="w-full py-4 px-6 rounded-2xl bg-[#3364E7] hover:bg-[#2b55c9] active:scale-[0.99] text-white font-medium text-sm flex items-center justify-center transition-all shadow-lg shadow-[#3364E7]/25 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <span>Começar</span>
          )}
        </button>
      </div>
    </div>
  );
}
