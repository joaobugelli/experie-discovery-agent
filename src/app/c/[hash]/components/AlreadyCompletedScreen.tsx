'use client';

import { CheckCircle2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface AlreadyCompletedScreenProps {
  campaignName: string;
}

export function AlreadyCompletedScreen({ campaignName }: AlreadyCompletedScreenProps) {
  return (
    <div className="flex-1 flex flex-col justify-between p-6 max-w-md mx-auto w-full text-center safe-pt safe-pb min-h-dvh">
      {/* Header oficial com branding padronizado */}
      <div className="w-full flex justify-center pt-4">
        <span className="font-urbanist lowercase text-lg font-semibold tracking-tight text-white select-none">
          experie guide
        </span>
      </div>

      {/* Conteúdo central */}
      <div className="my-auto space-y-4 px-4">
        <div className="w-14 h-14 rounded-full bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-medium tracking-tight text-white">
          Você já concluiu esta conversa!
        </h1>
        <p className="text-zinc-400 text-sm leading-relaxed font-normal">
          Obrigado por ajudar a construir o experie guide. Suas respostas foram salvas e vão contribuir para os próximos passos do projeto.
        </p>
      </div>

      {/* Botão inferior destacado para a Home */}
      <div className="w-full pb-6">
        <Link
          href="/"
          className="w-full py-3.5 px-6 rounded-2xl bg-white hover:bg-zinc-200 text-black font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg"
        >
          <span>Conhecer o experie guide</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
