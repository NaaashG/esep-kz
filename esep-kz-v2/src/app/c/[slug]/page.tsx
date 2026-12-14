import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { CalcField } from '@/lib/calculator-utils';
import PublicCalculator from '@/components/PublicCalculator';

export default async function PublicCalculatorPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ embed?: string }>;
}) {
  const { slug } = await params;
  const { embed } = await searchParams;
  const isEmbed = embed === '1';

  const supabase = await createClient();
  const { data: calc } = await supabase
    .from('calculators')
    .select('*, profiles(plan)')
    .eq('slug', slug)
    .eq('is_published', true)
    .single();

  if (!calc) notFound();

  const profileData = Array.isArray(calc.profiles) ? calc.profiles[0] : calc.profiles;
  const plan = (profileData as { plan?: string } | null)?.plan ?? 'free';

  return (
    <main
      className={
        isEmbed
          ? 'p-2 bg-transparent'
          : 'min-h-screen bg-slate-100 flex items-center justify-center p-4 py-8'
      }
    >
      <PublicCalculator
        calculator={{
          id: calc.id,
          slug: calc.slug,
          title_ru: calc.title_ru,
          title_kz: calc.title_kz || '',
          subtitle_ru: calc.subtitle_ru || '',
          subtitle_kz: calc.subtitle_kz || '',
          currency: calc.currency || '₸',
          accent_color: calc.accent_color || '#10b981',
          whatsapp_phone: calc.whatsapp_phone || '',
          fields: Array.isArray(calc.fields) ? (calc.fields as CalcField[]) : [],
          formula: calc.formula || '0',
        }}
        plan={plan}
        isEmbed={isEmbed}
      />
    </main>
  );
}
