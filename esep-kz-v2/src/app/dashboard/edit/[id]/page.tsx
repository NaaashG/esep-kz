import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { CalculatorRecord } from '@/lib/calculator-utils';
import CalculatorEditor from '@/components/CalculatorEditor';

export default async function EditCalculatorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const [{ data: calc }, { data: profile }] = await Promise.all([
    supabase.from('calculators').select('*').eq('id', id).eq('user_id', user.id).single(),
    supabase.from('profiles').select('plan').eq('id', user.id).single(),
  ]);

  if (!calc) notFound();

  return (
    <CalculatorEditor
      initialCalc={calc as unknown as CalculatorRecord}
      plan={profile?.plan ?? 'free'}
    />
  );
}
