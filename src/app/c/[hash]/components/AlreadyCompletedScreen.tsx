'use client';

import { CheckCircle2, Compass, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface AlreadyCompletedScreenProps {
  campaignName: string;
}

export function AlreadyCompletedScreen({ campaignName }: AlreadyCompletedScreenProps) {
  return (
    <div className="flex-1 flex flex-col justify-between p-6 max-w-md mx-auto w-full text-center safe-pt safe-pb">
      <div className="w-full flex justify-center pt-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-semibold text-lg tracking-tight text-white">Experiê</span>
        </div>
      </div>

      <div className="my-auto space-y-4 px-4">
        <div className="w-14 h-14 rounded-full bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Você já participou desta conversa!
        </h1>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Muito obrigado pela sua contribuição na pesquisa <span className="text-zinc-200 font-medium">"{campaignName}"</span>. Suas respostas já estão guardadas com carinho pelo time do Experiê.
        </p>
      </div>

      <div className="w-full pb-6">
        <Link
          href="/"
          className="w-full py-3.5 px-6 rounded-2xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-200 font-medium text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <span>Conhecer o Experiê</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
