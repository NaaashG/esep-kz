import Link from 'next/link';
import { Calculator, MessageCircle, Globe, Sparkles, Check } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-slate-900">
            <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Calculator className="w-4 h-4" />
            </span>
            Esep.kz
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-2"
            >
              Войти
            </Link>
            <Link
              href="/dashboard"
              className="text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl transition"
            >
              Создать бесплатно
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-5 pt-16 pb-14 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Сделано для бизнеса в Казахстане
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight max-w-3xl mx-auto">
            Калькулятор цены для Instagram и сайта с заявкой в WhatsApp за 5 минут
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
            Клиент сам двигает ползунки, видит примерную стоимость в тенге и отправляет вам в
            WhatsApp готовую заявку со всеми параметрами. Работает по прямой ссылке без сайта.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-7 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-2xl shadow-sm transition"
            >
              Собрать калькулятор бесплатно
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-7 py-3.5 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded-2xl border border-slate-200 transition"
            >
              Войти в кабинет
            </Link>
          </div>

          <div className="mt-14 grid sm:grid-cols-3 gap-5 text-left">
            <div className="bg-white p-6 rounded-2xl border border-slate-200">
              <MessageCircle className="w-6 h-6 text-emerald-600 mb-3" />
              <h3 className="font-bold text-slate-900 mb-1">Заявки в WhatsApp и Telegram</h3>
              <p className="text-sm text-slate-600">
                Меньше пустых «Цена?» в директе — клиент пишет сразу с выбранными размерами и
                бюджетом.
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200">
              <Globe className="w-6 h-6 text-emerald-600 mb-3" />
              <h3 className="font-bold text-slate-900 mb-1">РУС / ҚАЗ и тенге ₸</h3>
              <p className="text-sm text-slate-600">
                Переключатель языка прямо в калькуляторе и готовые шаблоны под мебель, карго и
                ремонт.
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200">
              <Calculator className="w-6 h-6 text-emerald-600 mb-3" />
              <h3 className="font-bold text-slate-900 mb-1">Ссылка для Instagram и 2GIS</h3>
              <p className="text-sm text-slate-600">
                Не нужен сайт: поставьте ссылку в шапку профиля или вставьте виджетом на Tilda.
              </p>
            </div>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-5 pb-20">
          <h2 className="text-2xl font-bold text-center text-slate-900 mb-8">Простые тарифы</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-7">
              <div className="text-sm font-semibold text-slate-500">FREE</div>
              <div className="mt-2 text-3xl font-extrabold text-slate-900">0 ₸</div>
              <p className="text-sm text-slate-500 mt-1">Для старта и первых клиентов</p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" /> 1 калькулятор по прямой ссылке
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" /> Заявки в WhatsApp + журнал в кабинете
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" /> Поддержка РУС / ҚАЗ
                </li>
              </ul>
              <Link
                href="/dashboard"
                className="mt-6 block text-center py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold text-sm transition"
              >
                Начать бесплатно
              </Link>
            </div>

            <div className="bg-slate-900 text-white rounded-3xl p-7 relative overflow-hidden">
              <div className="text-sm font-semibold text-emerald-400">PRO</div>
              <div className="mt-2 text-3xl font-extrabold">
                3 990 ₸ <span className="text-sm font-normal text-slate-400">/ мес</span>
              </div>
              <p className="text-sm text-slate-400 mt-1">Для активного бизнеса и продаж</p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-200">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" /> Отключение логотипа Esep.kz
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" /> До 5 калькуляторов и вставка на сайт
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" /> Мгновенные уведомления в Telegram
                </li>
              </ul>
              <Link
                href="/dashboard"
                className="mt-6 block text-center py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm transition"
              >
                Попробовать
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
