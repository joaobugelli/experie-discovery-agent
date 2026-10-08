'use client';

interface OnboardingScreenProps {
  title?: string;
  description?: string;
  componentText?: string;
  onStart: () => void;
  isLoading?: boolean;
}

const DEFAULT_TITLE = 'faça parte do começo do experie guide';
const DEFAULT_DESCRIPTION =
  'Estamos criando uma nova forma de descobrir e aproveitar experiências na sua própria cidade.\n\nQueremos ouvir como você aproveita sua cidade, começando pelas suas experiências gastronômicas. Suas histórias vão ajudar a construir esse projeto.';

export function OnboardingScreen({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  componentText,
  onStart,
  isLoading = false,
}: OnboardingScreenProps) {
  const paragraphs = description
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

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
        <div className="space-y-4">
          <h1 className="font-urbanist text-[1.6rem] font-bold tracking-tight text-white leading-tight">
            {title}
          </h1>

          <div className="space-y-3 text-zinc-400 text-sm leading-relaxed">
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </div>

        {/* Componente informativo condicional (só renderiza se preenchido na configuração) */}
        {componentText && componentText.trim().length > 0 && (
          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
            <p className="text-xs text-zinc-300 leading-relaxed">
              {componentText}
            </p>
          </div>
        )}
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
