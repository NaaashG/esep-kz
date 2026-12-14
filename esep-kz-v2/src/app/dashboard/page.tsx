import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import {
  Calculator,
  ExternalLink,
  Pencil,
  Plus,
  MessageSquare,
  Crown,
  Send,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import {
  PRESET_TEMPLATES,
  formatPrice,
  getPlanConfig,
  LeadRecord,
} from '@/lib/calculator-utils';
import DashboardActions from '@/components/DashboardActions';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ err?: string; limit?: string }>;
}) {
  const { err, limit } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const [{ data: profile }, { data: calculators }, { data: leads }] = await Promise.all([
    supabase.from('profiles').select('plan').eq('id', user.id).single(),
    supabase
      .from('calculators')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('leads')
      .select('id, calculator_id, total_price, details, lang, created_at, calculators(title_ru, slug, currency)')
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  const currentPlan = profile?.plan ?? 'free';
  const planConfig = getPlanConfig(currentPlan);
  const calcCount = calculators?.length ?? 0;

  async function createFromPreset(formData: FormData) {
    'use server';
    const presetKey = String(formData.get('preset') || 'mebel');
    const preset = PRESET_TEMPLATES.find((p) => p.key === presetKey) || PRESET_TEMPLATES[0];

    const sb = await createClient();
    const {
      data: { user: currentUser },
    } = await sb.auth.getUser();
    if (!currentUser) redirect('/login');

    await sb.from('profiles').upsert(
      { id: currentUser.id, email: currentUser.email ?? '' },
      { onConflict: 'id', ignoreDuplicates: true }
    );

    const [{ data: userProfile }, { count }] = await Promise.all([
      sb.from('profiles').select('plan').eq('id', currentUser.id).single(),
      sb.from('calculators').select('*', { count: 'exact', head: true }).eq('user_id', currentUser.id),
    ]);

    const cfg = getPlanConfig(userProfile?.plan);
    if ((count ?? 0) >= cfg.maxCalculators) {
      redirect('/dashboard?limit=1');
    }

    const randomSlug = `${preset.key}-${Math.random().toString(36).slice(2, 6)}`;

    const { data: created, error: insertError } = await sb
      .from('calculators')
      .insert({
        user_id: currentUser.id,
        slug: randomSlug,
        whatsapp_phone: '77001234567',
        ...preset.data,
      })
      .select('id')
      .single();

    if (insertError) {
      redirect(`/dashboard?err=${encodeURIComponent(insertError.message)}`);
    }

    revalidatePath('/dashboard');
    if (created?.id) {
      redirect(`/dashboard/edit/${created.id}`);
    }
  }

  async function signOut() {
    'use server';
    const sb = await createClient();
    await sb.auth.signOut();
    redirect('/login');
  }

  const typedLeads = (leads || []) as unknown as LeadRecord[];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-5 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg text-slate-900">
            <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Calculator className="w-4 h-4" />
            </span>
            Esep.kz
          </Link>
          <Link
            href="/dashboard/billing"
            className="inline-flex items-center gap-1 text-xs font-semibold uppercase px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition"
          >
            <Crown className="w-3 h-3" />
            {planConfig.label} ({calcCount}/{planConfig.maxCalculators})
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/billing"
            className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition"
          >
            Тарифы
          </Link>
          <span className="text-sm text-slate-500 hidden md:inline">{user.email}</span>
          <form action={signOut}>
            <button className="text-sm font-medium text-slate-600 hover:text-red-600 transition">
              Выйти
            </button>
          </form>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-5 sm:p-8 space-y-10">
        {err && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-2xl">
            <b>Ошибка базы данных:</b> {err}
          </div>
        )}

        {limit === '1' && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 text-sm p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <b>Достигнут лимит тарифа {planConfig.label}:</b> максимум {planConfig.maxCalculators}{' '}
              калькулятор. Перейдите на PRO, чтобы создавать до 5 калькуляторов и получать заявки в
              Telegram.
            </div>
            <Link
              href="/dashboard/billing"
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shrink-0 text-center"
            >
              Подключить PRO
            </Link>
          </div>
        )}

        {/* Быстрое создание по шаблону */}
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">
            Создать новый калькулятор из шаблона РК
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {PRESET_TEMPLATES.map((preset) => (
              <form key={preset.key} action={createFromPreset}>
                <input type="hidden" name="preset" value={preset.key} />
                <button
                  type="submit"
                  className="w-full text-left bg-white hover:border-emerald-400 border border-slate-200 rounded-2xl p-4 transition group shadow-sm"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-900 group-hover:text-emerald-700 transition">
                      {preset.name}
                    </span>
                    <Plus className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
                  </div>
                  <p className="text-xs text-slate-500">{preset.badge} • РУС / ҚАЗ • ₸</p>
                </button>
              </form>
            ))}
          </div>
        </section>

        {/* Список калькуляторов */}
        <section>
          <h1 className="text-xl font-bold text-slate-900 mb-4">Мои калькуляторы</h1>
          {!calculators?.length ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center text-slate-500 text-sm">
              У вас пока нет калькуляторов. Нажмите на любой шаблон выше, чтобы создать первый.
            </div>
          ) : (
            <div className="grid gap-4">
              {calculators.map((calc) => (
                <div
                  key={calc.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: calc.accent_color || '#10b981' }}
                      />
                      <h3 className="font-bold text-slate-900">{calc.title_ru}</h3>
                      {calc.telegram_chat_id && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">
                          <Send className="w-2.5 h-2.5" /> TG
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Ссылка: <span className="font-mono text-slate-700">/c/{calc.slug}</span> •
                      WhatsApp: +{calc.whatsapp_phone}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/dashboard/edit/${calc.id}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Редактор
                    </Link>

                    <Link
                      href={`/c/${calc.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition"
                    >
                      Открыть
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>

                    <DashboardActions calculatorId={calc.id} slug={calc.slug} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Последние заявки (Лиды) */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="w-5 h-5 text-emerald-600" />
            <h2 className="text-xl font-bold text-slate-900">Последние заявки ({typedLeads.length})</h2>
          </div>

          {!typedLeads.length ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              Заявок пока нет. Когда клиент нажмет «Отправить расчет в WhatsApp», расчет появится здесь.
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="divide-y divide-slate-100">
                {typedLeads.map((lead) => {
                  const calcInfo = Array.isArray(lead.calculators)
                    ? lead.calculators[0]
                    : lead.calculators;
                  return (
                    <div
                      key={lead.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-slate-900">
                            {calcInfo?.title_ru || 'Калькулятор'}
                          </span>
                          <span className="text-xs text-slate-400">
                            {new Date(lead.created_at).toLocaleString('ru-RU')}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {Object.entries(lead.details || {}).map(([k, v]) => (
                            <span
                              key={k}
                              className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
                            >
                              {k}: <b>{String(v)}</b>
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="text-base font-extrabold text-emerald-700 shrink-0">
                        {formatPrice(Number(lead.total_price), calcInfo?.currency || '₸')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
