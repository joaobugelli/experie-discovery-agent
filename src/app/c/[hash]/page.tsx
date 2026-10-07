import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { Compass, AlertCircle } from 'lucide-react';
import { SupabaseConfigRepository } from '@/repositories/supabase-config-repository';
import { LocalFileConfigRepository } from '@/repositories/config-repository';
import { CampaignFlowContainer } from './components/CampaignFlowContainer';

interface CampaignPageProps {
  params: Promise<{ hash: string }>;
}

export default async function CampaignPage({ params }: CampaignPageProps) {
  const { hash } = await params;

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return (
      <main className="min-h-dvh flex flex-col items-center justify-center p-6 text-center text-zinc-400">
        <p className="text-sm">Configuração de banco de dados não encontrada.</p>
      </main>
    );
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const localRepo = new LocalFileConfigRepository();
  const configRepo = new SupabaseConfigRepository(supabase, localRepo);

  try {
    // 1. Resolve a campanha ativa
    const campaign = await configRepo.getCampaign(hash);
    if (!campaign.active) {
      throw new Error('Esta pesquisa foi encerrada.');
    }

    // 2. Resolve os dados da pesquisa
    const research = await configRepo.getResearch(campaign.research_id);
    if (!research.active) {
      throw new Error('Esta pesquisa está temporariamente inativa.');
    }

    return (
      <main className="min-h-dvh flex flex-col bg-black text-zinc-100">
        <CampaignFlowContainer
          campaign={{
            hash_code: campaign.hash_code,
            campaign_name: campaign.campaign_name,
          }}
          research={{
            id: research.id,
            title: research.title,
            show_onboarding: research.show_onboarding,
            onboarding_config: research.onboarding_config,
            contact_capture: research.contact_capture,
          }}
        />
      </main>
    );
  } catch (error) {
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
          <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Pesquisa indisponível
          </h1>
          <p className="text-zinc-400 text-sm leading-relaxed">
            {(error as Error).message ||
              'Não conseguimos encontrar esta campanha de pesquisa ou ela já foi encerrada.'}
          </p>
        </div>

        <footer className="w-full pb-6">
          <Link
            href="/"
            className="w-full py-3.5 px-6 rounded-2xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-200 font-medium text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            Conhecer o Experiê
          </Link>
        </footer>
      </main>
    );
  }
}
