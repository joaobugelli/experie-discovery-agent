import { redirect } from 'next/navigation';
import { Sparkles, ShieldCheck, Share2 } from 'lucide-react';
import { HomeLeadCapture } from './components/HomeLeadCapture';

interface HomePageProps {
  searchParams: Promise<{ c?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { c: campaignHash } = await searchParams;

  // Redireciona imediatamente para a rota canônica /c/[hash] se o parâmetro de query estiver presente
  if (campaignHash) {
    redirect(`/c/${campaignHash}`);
  }

  const pilares = [
    {
      icon: Sparkles,
      title: 'Experiências que combinam com você',
      description:
        'Descubra lugares que combinam com seu estilo, seu bolso e seu momento, de um encontro a uma saída com amigos.',
    },
    {
      icon: ShieldCheck,
      title: 'Recomendações em que você confia',
      description:
        'Explore os lugares favoritos dos seus amigos e veja suas recomendações e opiniões para escolher seu próximo rolê.',
    },
    {
      icon: Share2,
      title: 'Compartilhe suas descobertas',
      description:
        'Conte suas experiências, troque indicações e inspire o próximo rolê de outras pessoas.',
    },
  ];

  return (
    <div className="min-h-dvh flex flex-col justify-between bg-black text-zinc-100 safe-pt safe-pb">
      {/* Header oficial */}
      <header className="w-full max-w-xl mx-auto px-6 py-6 flex items-center justify-between">
        <span className="font-urbanist lowercase text-xl font-semibold tracking-tight text-white select-none">
          experie guide
        </span>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 w-full max-w-xl mx-auto px-6 py-4 space-y-8 text-center">
        {/* Hero Section */}
        <section className="space-y-4 pt-2">
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-white leading-tight">
            Descubra novas experiências na sua própria cidade
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-lg mx-auto font-normal">
            O experie guide é um guia inteligente e colaborativo que ajuda você a descobrir experiências gastronômicas, culturais e de lazer que combinam com você e a aproveitar mais a sua própria cidade.
          </p>
        </section>

        {/* Pilares de Proposta de Valor */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
          {pilares.map((pilar, index) => {
            const Icon = pilar.icon;
            return (
              <div
                key={index}
                className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-850 border-zinc-800/60 space-y-2"
              >
                <div className="w-8 h-8 rounded-xl bg-zinc-900 flex items-center justify-center text-zinc-200">
                  <Icon className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-medium text-white tracking-tight">
                  {pilar.title}
                </h2>
                <p className="text-xs text-zinc-400 leading-relaxed font-normal">
                  {pilar.description}
                </p>
              </div>
            );
          })}
        </section>

        {/* Card Integrado de Captura de Lead */}
        <section className="pt-2">
          <HomeLeadCapture />
        </section>

        {/* Bloco Informativo de Campanha Física / QR Code */}
        <section className="p-4 rounded-2xl bg-zinc-950/50 border border-zinc-800/60 text-xs text-zinc-400 text-center space-y-1">
          <p className="font-medium text-zinc-300">
            Recebeu um QR code do experie?
          </p>
          <p className="text-[11px] text-zinc-500 leading-relaxed">
            Escaneie o código para conversar sobre suas experiências na cidade e ajudar a construir o experie guide.
          </p>
        </section>
      </main>

      {/* Rodapé Oficial */}
      <footer className="w-full max-w-xl mx-auto px-6 py-8 text-center border-t border-zinc-900/60 text-xs text-zinc-600">
        experie guide &bull; São Paulo, Brasil
      </footer>
    </div>
  );
}
