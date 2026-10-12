'use client';

import { useState, useEffect } from 'react';
import { OnboardingScreen } from './OnboardingScreen';
import { ChatContainer } from './ChatContainer';
import { AlreadyCompletedScreen } from './AlreadyCompletedScreen';

interface CampaignFlowContainerProps {
  campaign: {
    hash_code: string;
    campaign_name: string;
  };
  research: {
    id: string;
    title: string;
    show_onboarding: boolean;
    onboarding_config?: {
      title: string;
      description: string;
      component_text?: string;
      estimated_time?: string;
    };
    contact_capture?: {
      enabled: boolean;
      prompt: string;
    };
  };
}

export function CampaignFlowContainer({ campaign, research }: CampaignFlowContainerProps) {
  const [step, setStep] = useState<'loading' | 'onboarding' | 'chat' | 'already_completed'>('loading');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [initialMessage, setInitialMessage] = useState<string | undefined>(undefined);
  const [isStarting, setIsStarting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    // 1. Checa se o respondente já finalizou esta campanha neste dispositivo
    try {
      const alreadyDone = localStorage.getItem(`experie_completed_${campaign.hash_code}`);
      if (alreadyDone === 'true') {
        setStep('already_completed');
        return;
      }
    } catch {
      // Ignora erro em ambientes com restrição de cookies/localStorage
    }

    // 2. Se a pesquisa tem onboarding, exibe a tela de apresentação
    if (research.show_onboarding) {
      setStep('onboarding');
    } else {
      // Se não tem onboarding, inicia a sessão diretamente
      startSession();
    }
  }, [campaign.hash_code, research.show_onboarding]);

  const startSession = async () => {
    setIsStarting(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hash_code: campaign.hash_code }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Falha ao iniciar sessão.');
      }

      setSessionId(data.data.session_id);
      setInitialMessage(data.data.initial_message);
      setStep('chat');
    } catch (err) {
      console.error('Erro ao iniciar sessão:', err);
      setErrorMessage((err as Error).message);
    } finally {
      setIsStarting(false);
    }
  };

  if (step === 'loading') {
    return (
      <div className="flex-1 flex items-center justify-center p-6 text-zinc-400 text-sm">
        {errorMessage ? (
          <div className="flex flex-col items-center gap-4 text-center max-w-xs">
            <div className="p-3 rounded-xl bg-red-950/50 border border-red-800 text-xs text-red-300">
              {errorMessage}
            </div>
            <button
              onClick={startSession}
              className="py-2.5 px-5 rounded-xl bg-white hover:bg-zinc-200 text-black font-semibold text-xs transition-all cursor-pointer shadow-md"
            >
              Tentar novamente
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <span>Carregando experiência...</span>
          </div>
        )}
      </div>
    );
  }

  if (step === 'already_completed') {
    return <AlreadyCompletedScreen campaignName={campaign.campaign_name} />;
  }

  if (step === 'onboarding') {
    return (
      <div className="flex-1 flex flex-col w-full">
        {errorMessage && (
          <div className="max-w-md mx-auto w-full px-6 pt-4">
            <div className="p-3 rounded-xl bg-red-950/50 border border-red-800 text-xs text-red-300">
              {errorMessage}
            </div>
          </div>
        )}
        <OnboardingScreen
          title={research.onboarding_config?.title}
          description={research.onboarding_config?.description}
          componentText={research.onboarding_config?.component_text}
          onStart={startSession}
          isLoading={isStarting}
        />
      </div>
    );
  }

  if (step === 'chat' && sessionId) {
    return (
      <ChatContainer
        sessionId={sessionId}
        campaignHash={campaign.hash_code}
        initialMessage={initialMessage}
        contactPrompt={research.contact_capture?.prompt}
      />
    );
  }

  return null;
}
