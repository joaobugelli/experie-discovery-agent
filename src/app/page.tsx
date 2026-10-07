import { redirect } from 'next/navigation';
import { Compass } from 'lucide-react';

interface HomePageProps {
  searchParams: Promise<{ c?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { c: campaignHash } = await searchParams;

  // Redireciona imediatamente para a rota canônica /c/[hash] se o parâmetro de query estiver presente
  if (campaignHash) {
    redirect(`/c/${campaignHash}`);
  }

  return (
    <main className="min-h-dvh flex flex-col items-center justify-between p-6 max-w-md mx-auto w-full text-center safe-pt safe-pb">
      <div className="w-full flex justify-center pt-8">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-semibold text-xl tracking-tight text-white">Experiê</span>
        </div>
      </div>

      <div className="flex flex-col items-center my-auto space-y-4 px-4">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Mapeando São Paulo através de conversas reais
        </h1>
        <p className="text-zinc-400 text-sm leading-relaxed">
          O Experiê conecta pessoas aos melhores bares, restaurantes e experiências culturais da cidade.
        </p>
        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-400 max-w-xs mt-6">
          Se você recebeu um QR Code ou convite de pesquisa, utilize o link direto da sua campanha para participar.
        </div>
      </div>

      <footer className="text-xs text-zinc-600 pb-4">
        &copy; {new Date().getFullYear()} Experiê &bull; São Paulo, Brasil
      </footer>
    </main>
  );
}
