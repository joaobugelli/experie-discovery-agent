'use client';

import { useState } from 'react';
import { InterviewCompletedCard } from '../c/[hash]/components/InterviewCompletedCard';
import { AlreadyCompletedScreen } from '../c/[hash]/components/AlreadyCompletedScreen';
import { HomeLeadCapture } from '../components/HomeLeadCapture';
import { ChatContainer } from '../c/[hash]/components/ChatContainer';
import { OnboardingScreen } from '../c/[hash]/components/OnboardingScreen';
import Link from 'next/link';
import { RefreshCw, Smartphone, Monitor, ExternalLink } from 'lucide-react';

export default function PreviewPage() {
  const [activeTab, setActiveTab] = useState<'card' | 'already_completed' | 'chat' | 'home_card' | 'onboarding'>('card');
  const [isMobileFrame, setIsMobileFrame] = useState(true);
  const [leadResetKey, setLeadResetKey] = useState(0);

  const resetLocalStorage = () => {
    try {
      localStorage.removeItem('experie_lead_submitted');
      localStorage.removeItem('experie_completed_demo-test');
      setLeadResetKey((k) => k + 1);
    } catch (e) {
      console.error(e);
    }
  };

  const simulateAlreadySubmitted = () => {
    try {
      localStorage.setItem('experie_lead_submitted', 'true');
      setLeadResetKey((k) => k + 1);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Barra de Ferramentas do Preview */}
      <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-md border-b border-zinc-800 p-4">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-sm font-semibold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Showroom de UX/UI — Experie (Fase 4)
            </h1>
            <p className="text-xs text-zinc-400">
              Validação direta de componentes e telas sem necessidade de simular turnos
            </p>
          </div>

          {/* Abas de Componentes */}
          <div className="flex items-center gap-1.5 bg-zinc-900 p-1 rounded-xl border border-zinc-800 text-xs">
            <button
              onClick={() => setActiveTab('card')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'card'
                  ? 'bg-white text-black font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              1. Card de Contato
            </button>
            <button
              onClick={() => setActiveTab('already_completed')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'already_completed'
                  ? 'bg-white text-black font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              2. Tela Pós-Conclusão
            </button>
            <button
              onClick={() => setActiveTab('home_card')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'home_card'
                  ? 'bg-white text-black font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              3. Card Lead (Home)
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'chat'
                  ? 'bg-white text-black font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              4. Chat & Auto-foco
            </button>
            <button
              onClick={() => setActiveTab('onboarding')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'onboarding'
                  ? 'bg-white text-black font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              5. Onboarding
            </button>
          </div>

          {/* Controles de Frame e Reset */}
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => setIsMobileFrame(!isMobileFrame)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white transition-colors"
              title="Alternar moldura mobile"
            >
              {isMobileFrame ? <Smartphone className="w-3.5 h-3.5" /> : <Monitor className="w-3.5 h-3.5" />}
              <span>{isMobileFrame ? '390px (Mobile)' : '100% (Livre)'}</span>
            </button>

            <button
              onClick={resetLocalStorage}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-amber-300 transition-colors"
              title="Limpar localStorage de leads"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Limpar Leads</span>
            </button>
          </div>
        </div>
      </header>

      {/* Atalhos para Páginas Completas */}
      <div className="bg-zinc-900/40 border-b border-zinc-800/60 px-4 py-2 text-xs text-zinc-400">
        <div className="max-w-5xl mx-auto flex items-center justify-between flex-wrap gap-2">
          <span>Abrir páginas completas do app:</span>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 underline font-medium"
            >
              Home Institucional (/) <ExternalLink className="w-3 h-3" />
            </Link>
            <Link
              href="/c/demo-test"
              target="_blank"
              className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 underline font-medium"
            >
              Campanha Ativa (/c/demo-test) <ExternalLink className="w-3 h-3" />
            </Link>
            <Link
              href="/c/link-inexistente"
              target="_blank"
              className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 underline font-medium"
            >
              Tela de Erro (/c/link-inexistente) <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Área de Visualização do Componente */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 overflow-y-auto">
        <div
          className={`w-full transition-all duration-300 ${
            isMobileFrame
              ? 'max-w-[390px] min-h-[720px] rounded-[40px] border-[6px] border-zinc-800 bg-black shadow-2xl p-4 overflow-hidden flex flex-col justify-center'
              : 'max-w-2xl bg-black rounded-3xl border border-zinc-800 p-6'
          }`}
        >
          {/* 1. Card de Contato */}
          {activeTab === 'card' && (
            <div className="space-y-4">
              <div className="text-center pb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  InterviewCompletedCard.tsx
                </span>
                <p className="text-xs text-zinc-500">
                  Botão branco full-width, checkbox desmarcado e sem ícone de coração
                </p>
              </div>

              <InterviewCompletedCard
                sessionId="00000000-0000-0000-0000-000000000000"
                campaignHash="demo-test"
                onLeadSubmitted={() => console.log('Lead enviado!')}
              />
            </div>
          )}

          {/* 2. Tela Pós-Conclusão */}
          {activeTab === 'already_completed' && (
            <div className="flex-1 flex flex-col">
              <div className="text-center pb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  AlreadyCompletedScreen.tsx
                </span>
                <p className="text-xs text-zinc-500">
                  Header experie guide oficial, check verde e botão Conhecer o Experie
                </p>
              </div>

              <div className="flex-1 border border-zinc-900 rounded-3xl bg-black">
                <AlreadyCompletedScreen campaignName="Pesquisa Demo São Paulo" />
              </div>
            </div>
          )}

          {/* 3. Card Lead Home */}
          {activeTab === 'home_card' && (
            <div key={leadResetKey} className="space-y-4">
              <div className="text-center pb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  HomeLeadCapture.tsx
                </span>
                <p className="text-xs text-zinc-500">
                  Sincronizado com localStorage. Alterne entre os estados abaixo:
                </p>
                <div className="flex justify-center gap-2 pt-2">
                  <button
                    onClick={simulateAlreadySubmitted}
                    className="px-2.5 py-1 text-[11px] bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-md"
                  >
                    Simular "Já Enviado"
                  </button>
                  <button
                    onClick={resetLocalStorage}
                    className="px-2.5 py-1 text-[11px] bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-md"
                  >
                    Simular "Novo Visitante"
                  </button>
                </div>
              </div>

              <HomeLeadCapture />
            </div>
          )}

          {/* 4. Chat com Auto-foco & Disclaimer */}
          {activeTab === 'chat' && (
            <div className="space-y-3">
              <div className="text-center pb-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  ChatContainer.tsx (Visualização Real)
                </span>
                <p className="text-xs text-zinc-500">
                  Teste o auto-foco no campo, o disclaimer discreto e o visual das mensagens
                </p>
              </div>

              <div className="h-[600px] border border-zinc-800 rounded-3xl overflow-hidden">
                <ChatContainer
                  sessionId="00000000-0000-0000-0000-000000000000"
                  campaignHash="demo-test"
                  initialMessage="Olá! Que bom ter você por aqui. Me conta: o que você mais curte fazer no seu tempo livre por São Paulo quando decide sair de casa?"
                />
              </div>
            </div>
          )}

          {/* 5. Onboarding */}
          {activeTab === 'onboarding' && (
            <div className="flex-1 flex flex-col">
              <div className="text-center pb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  OnboardingScreen.tsx
                </span>
                <p className="text-xs text-zinc-500">
                  Header experie guide e botão branco com texto preto
                </p>
              </div>

              <div className="flex-1 border border-zinc-900 rounded-3xl bg-black overflow-hidden flex flex-col">
                <OnboardingScreen
                  componentText="Converse com a IA do experie. Você pode encerrar quando quiser."
                  onStart={() => alert('Começar clicado!')}
                />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
