import { redirect } from 'next/navigation';
import { Sparkles, Compass, Users } from 'lucide-react';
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
      title: 'Curadoria autêntica',
      description:
        'Uma seleção de cafés, restaurantes e espaços culturais a partir de experiências reais de quem vive a cidade.',
    },
    {
      icon: Compass,
      title: 'Descobertas que combinam com você',
      description:
        'Lugares para diferentes ocasiões, companhias e regiões de São Paulo.',
    },
    {
      icon: Users,
      title: 'Construído em comunidade',
      description:
        'Histórias e indicações de quem explora a cidade ajudam a dar forma ao guia.',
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
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
            Descubra novas experiências na sua própria cidade
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-lg mx-auto">
            Estamos criando o experie guide: um guia inteligente e colaborativo para descobrir
            experiências gastronômicas pela cidade.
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
                <h2 className="text-sm font-semibold text-white tracking-tight">
                  {pilar.title}
                </h2>
                <p className="text-xs text-zinc-400 leading-relaxed">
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
            Recebeu um convite físico ou QR Code?
          </p>
          <p className="text-[11px] text-zinc-500 leading-relaxed">
            Acesse pelo link exclusivo da sua campanha para participar do nosso discovery.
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
