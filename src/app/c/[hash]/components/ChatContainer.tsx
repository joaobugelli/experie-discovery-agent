'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Mic, Trash2, Check, Loader2, ArrowUp } from 'lucide-react';
import { InterviewCompletedCard } from './InterviewCompletedCard';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { formatRecordingDisplay, validateAudioDuration } from '@/utils/audio-utils';
import { isTouchDevice } from '@/utils/device-utils';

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
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [audioFeedback, setAudioFeedback] = useState<string | null>(null);
  const isAudioSourceRef = useRef(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-ajuste de altura dinâmica do textarea (cresce verticalmente para cima até ~130px)
  const adjustTextareaHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    const newHeight = Math.min(textarea.scrollHeight, 130);
    textarea.style.height = `${Math.max(newHeight, 38)}px`;
  }, []);

  useEffect(() => {
    adjustTextareaHeight();
  }, [inputValue, adjustTextareaHeight]);

  // Auto-foco contínuo no campo de digitação após carregamentos (apenas desktop / não-touch)
  useEffect(() => {
    if (!isLoading && !isCompleted && !isTranscribing && !isTouchDevice()) {
      textareaRef.current?.focus();
    }
  }, [isLoading, isCompleted, isTranscribing]);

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

  // Auto-scroll suave e robusto para a última mensagem / indicador de digitação
  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    if (mainRef.current) {
      mainRef.current.scrollTo({
        top: mainRef.current.scrollHeight,
        behavior,
      });
    }
    messagesEndRef.current?.scrollIntoView({ behavior, block: 'end' });
  }, []);

  useEffect(() => {
    scrollToBottom('smooth');
    // Em dispositivos móveis ou durante transições de layout (ex.: fechamento do teclado virtual,
    // que leva de 250 a 300ms), disparar checagens temporizadas para garantir que a rolagem
    // alcance o fim absoluto do container após a viewport estabilizar.
    const t1 = setTimeout(() => scrollToBottom('smooth'), 100);
    const t2 = setTimeout(() => scrollToBottom('smooth'), 300);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [messages, isLoading, isCompleted, isTranscribing, scrollToBottom]);

  // Acompanha redimensionamentos da visualViewport no mobile (ex: teclado virtual abrindo/fechando)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;

    const handleViewportResize = () => {
      if (isLoading) {
        scrollToBottom('smooth');
      }
    };

    const viewport = window.visualViewport;
    viewport.addEventListener('resize', handleViewportResize);
    return () => {
      viewport.removeEventListener('resize', handleViewportResize);
    };
  }, [isLoading, scrollToBottom]);

  // Envia áudio para a rota de transcrição
  const processAudioBlob = useCallback(
    async (blob: Blob) => {
      setIsTranscribing(true);
      setAudioFeedback(null);

      try {
        const formData = new FormData();
        const extension = blob.type.includes('mp4') ? 'mp4' : 'webm';
        formData.append('audio', blob, `audio-recording.${extension}`);

        const response = await fetch('/api/transcribe', {
          method: 'POST',
          body: formData,
        });

        const data = await response.json();

        if (!response.ok || data.error) {
          throw new Error(data.error || 'Falha ao transcrever o áudio.');
        }

        const text = data.text?.trim();
        if (text) {
          isAudioSourceRef.current = true;
          setInputValue((prev) => (prev ? `${prev.trim()}\n${text}` : text));
          // Dá foco no textarea para o usuário revisar e enviar (apenas em desktop / não-touch)
          if (!isTouchDevice()) {
            setTimeout(() => {
              textareaRef.current?.focus();
            }, 50);
          }
        } else {
          setAudioFeedback('Não foi possível identificar fala clara no áudio. Pode tentar de novo?');
          setTimeout(() => setAudioFeedback(null), 4000);
        }
      } catch (err: any) {
        console.error('Erro no pipeline de transcrição:', err);
        setAudioFeedback(err.message || 'Erro ao transcrever áudio. Tente novamente.');
        setTimeout(() => setAudioFeedback(null), 4000);
      } finally {
        setIsTranscribing(false);
      }
    },
    []
  );

  // Hook do gravador de áudio
  const {
    isRecording,
    recordingTime,
    error: recorderError,
    startRecording,
    stopRecording,
    cancelRecording,
    clearError,
  } = useAudioRecorder(processAudioBlob);

  // Exibe erro do gravador como feedback temporário
  useEffect(() => {
    if (recorderError) {
      setAudioFeedback(recorderError);
      const timer = setTimeout(() => {
        setAudioFeedback(null);
        clearError();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [recorderError, clearError]);

  const handleStartRecording = async () => {
    if (isLoading || isCompleted || isTranscribing) return;
    setAudioFeedback(null);
    await startRecording();
  };

  const handleFinishRecording = async () => {
    const durationValidation = validateAudioDuration(recordingTime);
    if (!durationValidation.valid) {
      setAudioFeedback(durationValidation.reason || 'Áudio muito curto.');
      cancelRecording();
      setTimeout(() => setAudioFeedback(null), 3500);
      return;
    }

    const blob = await stopRecording();
    if (blob) {
      await processAudioBlob(blob);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isLoading || isCompleted || isRecording || isTranscribing) return;

    const userMessageId = `msg-user-${Date.now()}`;
    const newMessages: ChatMessage[] = [
      ...messages,
      { id: userMessageId, role: 'user', content: trimmed },
    ];

    const inputType = isAudioSourceRef.current ? 'audio' : 'text';
    isAudioSourceRef.current = false;

    setMessages(newMessages);
    setInputValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      // No mobile / touch, fecha o teclado virtual imediatamente ao enviar
      if (isTouchDevice()) {
        textareaRef.current.blur();
      }
    }
    setIsLoading(true);
    scrollToBottom('smooth');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          message: trimmed,
          input_type: inputType,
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // No desktop: Enter envia a mensagem; Shift + Enter adiciona nova linha
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="relative flex flex-col h-dvh max-w-md mx-auto w-full bg-black text-zinc-100 overflow-hidden">
      {/* Header Fixo com Degradê de Opacidade */}
      <header className="absolute top-0 inset-x-0 z-20 pointer-events-none safe-pt">
        <div
          className="absolute top-0 left-0 right-0 h-24 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, #000000 0%, #000000 45%, rgba(0, 0, 0, 0.85) 70%, rgba(0, 0, 0, 0.3) 90%, rgba(0, 0, 0, 0) 100%)',
          }}
        />

        <div className="relative flex items-center justify-between px-5 pt-4 pb-2 pointer-events-auto">
          <span className="font-urbanist lowercase text-lg font-semibold tracking-tight text-white select-none">
            experie guide
          </span>
        </div>
      </header>

      {/* Área de Mensagens com Scroll */}
      <main ref={mainRef} className="flex-1 overflow-y-auto px-4 pt-24 pb-12 space-y-6">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {isUser ? (
                <div className="max-w-[82%] px-4 py-3 rounded-2xl bg-[#16194f] border border-indigo-900/40 text-white text-sm sm:text-base leading-relaxed break-words shadow-sm space-y-2 whitespace-pre-line">
                  {msg.content.split(/\n\s*\n/).map((paragraph, idx) => (
                    <p key={idx} className="leading-relaxed">
                      {paragraph.trim()}
                    </p>
                  ))}
                </div>
              ) : (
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

        {/* Indicador de Digitação (Typing Indicator) */}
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

        <div ref={messagesEndRef} className="h-2 scroll-mb-6" aria-hidden="true" />
      </main>

      {/* Input Inferior Flutuante com auto-resize e suporte a áudio */}
      <footer className="sticky bottom-0 z-20 p-3.5 bg-black/95 backdrop-blur-md safe-pb">
        {isCompleted ? (
          <div className="py-2.5 px-4 text-center rounded-2xl bg-zinc-900/50 border border-zinc-800 text-xs text-zinc-400">
            Esta conversa foi concluída. Obrigado por nos ajudar a construir o Experie!
          </div>
        ) : (
          <div>
            {/* Mensagem de Feedback de Áudio / Aviso */}
            {audioFeedback && (
              <div className="mb-2 px-3 py-1.5 text-xs text-amber-300 bg-amber-950/60 border border-amber-800/60 rounded-xl text-center transition-all animate-fade-in">
                {audioFeedback}
              </div>
            )}

            <div className="bg-[#27272a] rounded-3xl p-2.5 sm:p-3 border border-zinc-700/60 shadow-lg transition-all">
              {isRecording ? (
                /* Estado Gravando Áudio */
                <div className="flex items-center justify-between min-h-[46px] px-2 py-1">
                  {/* Botão Cancelar (Lixeira Vermelha) */}
                  <button
                    type="button"
                    onClick={cancelRecording}
                    title="Cancelar gravação"
                    className="p-2 text-zinc-400 hover:text-red-400 hover:bg-red-950/40 rounded-full active:scale-95 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-5 h-5 text-red-400" />
                  </button>

                  {/* Indicador Central: Ponto Vermelho Pulsante + Cronômetro */}
                  <div className="flex items-center gap-2 text-sm text-zinc-200 font-mono">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-sm shadow-red-500/50" />
                    <span className="tabular-nums font-medium">
                      {formatRecordingDisplay(recordingTime)}
                    </span>
                  </div>

                  {/* Botão Concluir Gravação (Check Verde) */}
                  <button
                    type="button"
                    onClick={handleFinishRecording}
                    title="Concluir gravação"
                    className="w-9 h-9 rounded-full bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white flex items-center justify-center transition-all shadow-md shadow-emerald-600/30 cursor-pointer"
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              ) : isTranscribing ? (
                /* Estado Transcrevendo Áudio */
                <div className="flex items-center justify-center gap-2.5 min-h-[46px] text-xs text-zinc-400 py-2">
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                  <span>Transcrevendo áudio...</span>
                </div>
              ) : (
                /* Estado Normal: Form em Coluna (Texto de ponta a ponta + Botões embaixo) */
                <form onSubmit={handleSendMessage} className="flex flex-col w-full">
                  {/* Área Superior (Retângulo Vermelho): Textarea de ponta a ponta */}
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    value={inputValue}
                    onChange={(e) => {
                      if (!e.target.value.trim()) {
                        isAudioSourceRef.current = false;
                      }
                      setInputValue(e.target.value);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Digite sua mensagem..."
                    disabled={isLoading}
                    className="w-full bg-transparent px-2 pt-1 pb-2 text-sm text-white placeholder-zinc-400 outline-none focus:outline-none focus:ring-0 focus:border-transparent resize-none max-h-[140px] overflow-y-auto leading-relaxed break-words"
                  />

                  {/* Área Inferior (Retângulo Azul): Barra dedicada para ações */}
                  <div className="flex items-center justify-between pt-1 px-1">
                    <div />

                    <div className="flex items-center gap-2">
                      {/* Botão Microfone para Iniciar Gravação */}
                      <button
                        type="button"
                        onClick={handleStartRecording}
                        disabled={isLoading}
                        title="Gravar relato em áudio"
                        className="p-1.5 text-zinc-400 hover:text-zinc-200 active:scale-95 transition-all disabled:opacity-40 cursor-pointer"
                      >
                        <Mic className="w-5 h-5" />
                      </button>

                      {/* Botão de Envio Circular Azul com Seta para Cima */}
                      <button
                        type="submit"
                        disabled={isLoading || !inputValue.trim()}
                        title="Enviar mensagem"
                        className="w-9 h-9 rounded-full bg-[#4f6bf5] hover:bg-[#435ce6] active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-white transition-all shadow-md shadow-indigo-600/30 cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>

            <p className="text-[10px] text-zinc-500 text-center mt-2">
              Esta conversa será salva para nos ajudar a construir o experie guide.
            </p>
          </div>
        )}
      </footer>
    </div>
  );
}
