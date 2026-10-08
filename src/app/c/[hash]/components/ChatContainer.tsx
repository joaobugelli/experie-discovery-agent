'use client';

import { useState, useRef, useEffect } from 'react';
import { Compass, Send, Mic, Sparkles } from 'lucide-react';
import { InterviewCompletedCard } from './InterviewCompletedCard';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface ChatContainerProps {
  sessionId: string;
  campaignHash: string;
  initialMessage?: string;
  contactPrompt?: string;
}

export function ChatContainer({
  sessionId,
  campaignHash,
  initialMessage,
  contactPrompt,
}: ChatContainerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (initialMessage) {
      return [
        {
          id: 'welcome',
          role: 'assistant',
          content: initialMessage,
        },
      ];
    }
    return [];
  });
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Se não recebemos initialMessage via prop, busca o histórico da sessão no servidor
  useEffect(() => {
    if (messages.length === 0) {
      if (initialMessage) {
        setMessages([
          {
            id: 'welcome',
            role: 'assistant',
            content: initialMessage,
          },
        ]);
      } else {
        fetch(`/api/sessions?session_id=${sessionId}`)
          .then((res) => res.json())
          .then((data) => {
            if (data.success && data.data?.messages?.length > 0) {
              setMessages(data.data.messages);
              if (data.data.session?.status === 'completed') {
                setIsCompleted(true);
              }
            }
          })
          .catch((err) => console.error('Erro ao buscar mensagens da sessão:', err));
      }
    }
  }, [sessionId, initialMessage, messages.length]);

  // Auto-scroll suave para a última mensagem
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, isCompleted]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isLoading || isCompleted) return;

    const userMessageId = `msg-user-${Date.now()}`;
    const newMessages: ChatMessage[] = [
      ...messages,
      { id: userMessageId, role: 'user', content: trimmed },
    ];

    setMessages(newMessages);
    setInputValue('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          message: trimmed,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Falha ao processar mensagem.');
      }

      const agentText = data.data.agent_response;
      const isConcluded = data.data.status === 'completed' || data.data.is_completed;

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-agent-${Date.now()}`,
          role: 'assistant',
          content: agentText,
        },
      ]);

      if (isConcluded) {
        setIsCompleted(true);
      }
    } catch (err) {
      console.error('Erro ao enviar mensagem:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-error-${Date.now()}`,
          role: 'assistant',
          content: 'Opa, deu uma pequena oscilação na conexão por aqui. Consegue me mandar de novo?',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-dvh max-w-md mx-auto w-full bg-black text-zinc-100">
      {/* Header Fixo Minimalista */}
      <header className="sticky top-0 z-20 flex items-center justify-between px-5 py-3.5 bg-black/90 backdrop-blur-md border-b border-zinc-900 safe-pt">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-600/30">
            <Compass className="w-3.5 h-3.5" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-sm tracking-tight text-white leading-none">Experiê</span>
            <span className="text-[10px] text-zinc-400 flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
              online
            </span>
          </div>
        </div>
        <div className="p-1 rounded-full text-zinc-500 hover:text-zinc-300">
          <Sparkles className="w-4 h-4 text-indigo-400/80" />
        </div>
      </header>

      {/* Área de Mensagens com Scroll */}
      <main className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {isUser ? (
                // Balão do Usuário: fundo azul/índigo escuro profundo conforme referência
                <div className="max-w-[82%] px-4 py-3 rounded-2xl bg-[#16194f] border border-indigo-900/40 text-white text-sm sm:text-base leading-relaxed break-words shadow-sm space-y-2 whitespace-pre-line">
                  {msg.content.split(/\n\s*\n/).map((paragraph, idx) => (
                    <p key={idx} className="leading-relaxed">
                      {paragraph.trim()}
                    </p>
                  ))}
                </div>
              ) : (
                // Mensagem do Assistente: SEM balão, respirando direto no fundo preto conforme referência
                <div className="max-w-[92%] text-zinc-100 text-sm sm:text-base leading-relaxed break-words pt-1 space-y-3 whitespace-pre-line">
                  {msg.content.split(/\n\s*\n/).map((paragraph, idx) => (
                    <p key={idx} className="leading-relaxed">
                      {paragraph.trim()}
                    </p>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Indicador de Digitação (Typing Indicator) sobre o fundo preto */}
        {(isLoading || messages.length === 0) && (
          <div className="flex items-center gap-1.5 py-2 px-1 text-zinc-400">
            <span className="w-2 h-2 rounded-full bg-zinc-500 animate-bounce [animation-delay:-0.3s]" />
            <span className="w-2 h-2 rounded-full bg-zinc-500 animate-bounce [animation-delay:-0.15s]" />
            <span className="w-2 h-2 rounded-full bg-zinc-500 animate-bounce" />
          </div>
        )}

        {/* Card de Encerramento e Captura de Contato */}
        {isCompleted && (
          <InterviewCompletedCard
            sessionId={sessionId}
            campaignHash={campaignHash}
            contactPrompt={contactPrompt}
          />
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* Input Inferior Flutuante em Pílula (conforme referência) */}
      <footer className="sticky bottom-0 z-20 p-3.5 bg-black/95 backdrop-blur-md safe-pb">
        {isCompleted ? (
          <div className="py-2.5 px-4 text-center rounded-2xl bg-zinc-900/50 border border-zinc-800 text-xs text-zinc-400">
            Esta conversa foi concluída. Obrigado por nos ajudar a construir o Experiê!
          </div>
        ) : (
          <form
            onSubmit={handleSendMessage}
            className="flex items-center bg-[#27272a] rounded-full px-3 py-1.5 border border-zinc-700/60 shadow-lg focus-within:border-indigo-500/70 transition-all"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Digite sua mensagem..."
              disabled={isLoading}
              className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-400 focus:outline-none"
            />

            <div className="flex items-center gap-2 pr-1">
              {/* Ícone de Microfone (preparado para Fase 4) */}
              <button
                type="button"
                disabled={isLoading}
                title="Áudio em breve na Fase 4"
                className="p-2 text-zinc-400 hover:text-zinc-200 transition-colors disabled:opacity-40"
              >
                <Mic className="w-5 h-5" />
              </button>

              {/* Botão de Envio Circular Azul/Índigo */}
              <button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                className="w-8 h-8 rounded-full bg-[#4f6bf5] hover:bg-[#435ce6] active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-white transition-all shadow-md shadow-indigo-600/30 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        )}
      </footer>
    </div>
  );
}
