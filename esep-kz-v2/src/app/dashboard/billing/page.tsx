import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, Check, Crown, MessageCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getPlanConfig } from '@/lib/calculator-utils';

export default async function BillingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', user.id)
    .single();

  const currentPlan = profile?.plan ?? 'free';
  const planConfig = getPlanConfig(currentPlan);
  const adminPhone = (process.env.NEXT_PUBLIC_ADMIN_WHATSAPP || '77001234567').replace(/\D/g, '');

  function getKaspiWhatsAppLink(planName: string, priceText: string) {
    const msg = `Здравствуйте! Хочу подключить тариф ${planName} (${priceText}) в Esep.kz.\nМой аккаунт: ${user?.email}`;
    return `https://wa.me/${adminPhone}?text=${encodeURIComponent(msg)}`;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-5 h-16 flex items-center justify-between">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Назад в кабинет
        </Link>
        <span className="text-xs font-semibold uppercase px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
          Текущий тариф: {planConfig.label}
        </span>
      </header>

      <main className="max-w-4xl mx-auto p-5 sm:p-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Тарифы и оплата через Kaspi</h1>
          <p className="text-sm text-slate-500 mt-1">
            Ваш аккаунт: <span className="font-medium text-slate-800">{user.email}</span>
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {/* FREE */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col">
            <div className="text-xs font-bold uppercase text-slate-400">FREE</div>
            <div className="mt-2 text-3xl font-extrabold text-slate-900">0 ₸</div>
            <p className="text-xs text-slate-500 mt-1">Базовый старт</p>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-700 flex-1">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" /> 1 калькулятор
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" /> Заявки в WhatsApp
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" /> Плашка «Сделано на Esep.kz»
              </li>
            </ul>

            <div className="mt-6 py-2.5 text-center rounded-xl bg-slate-100 text-slate-500 text-xs font-semibold">
              {currentPlan === 'free' ? 'Ваш текущий тариф' : 'Базовый тариф'}
            </div>
          </div>

          {/* PRO */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 flex flex-col shadow-lg">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-emerald-400">
              <Crown className="w-3.5 h-3.5" /> PRO
            </div>
            <div className="mt-2 text-3xl font-extrabold">
              3 990 ₸ <span className="text-xs font-normal text-slate-400">/ мес</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">Оптимально для бизнеса</p>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-200 flex-1">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" /> До 5 калькуляторов
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" /> Без логотипа Esep.kz
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" /> Уведомления о заявках в Telegram
              </li>
            </ul>

            {currentPlan === 'pro' ? (
              <div className="mt-6 py-2.5 text-center rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                Активен на вашем аккаунте
              </div>
            ) : (
              <a
                href={getKaspiWhatsAppLink('PRO', '3 990 ₸/мес')}
                target="_blank"
                rel="noreferrer"
                className="mt-6 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <MessageCircle className="w-4 h-4" />
                Оплатить через Kaspi
              </a>
            )}
          </div>

          {/* AGENCY */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col">
            <div className="text-xs font-bold uppercase text-indigo-600">AGENCY</div>
            <div className="mt-2 text-3xl font-extrabold text-slate-900">
              9 900 ₸ <span className="text-xs font-normal text-slate-400">/ мес</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Для таргетологов и студий</p>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-700 flex-1">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" /> До 50 калькуляторов
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" /> Без логотипа Esep.kz
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" /> Telegram-уведомления на каждый проект
              </li>
            </ul>

            {currentPlan === 'agency' ? (
              <div className="mt-6 py-2.5 text-center rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold">
                Активен на вашем аккаунте
              </div>
            ) : (
              <a
                href={getKaspiWhatsAppLink('AGENCY', '9 900 ₸/мес')}
                target="_blank"
                rel="noreferrer"
                className="mt-6 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <MessageCircle className="w-4 h-4" />
                Оплатить через Kaspi
              </a>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
